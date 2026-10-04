
CREATE TABLE public.materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, type text NOT NULL DEFAULT 'PLA', brand text, color text,
  weight_g numeric NOT NULL DEFAULT 1000, available_g numeric NOT NULL DEFAULT 1000,
  roll_price numeric NOT NULL DEFAULT 0, supplier text, purchased_at date,
  min_g numeric NOT NULL DEFAULT 200,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.product_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES public.materials(id) ON DELETE CASCADE,
  grams numeric NOT NULL CHECK (grams > 0),
  UNIQUE (product_id, material_id)
);
CREATE INDEX ON public.product_materials(material_id);
CREATE TABLE public.inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  material_id uuid REFERENCES public.materials(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('entrada','venda','ajuste','perda','defeito','uso_interno','devolucao','consumo')),
  qty numeric NOT NULL, note text, order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  actor uuid, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.inventory_movements(product_id);
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS min_stock integer NOT NULL DEFAULT 3;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS packaging_cost numeric NOT NULL DEFAULT 0;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS other_cost numeric NOT NULL DEFAULT 0;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS coupon text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS utm jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS stock_applied boolean NOT NULL DEFAULT false;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS material_applied boolean NOT NULL DEFAULT false;

CREATE TABLE public.custom_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, phone text, email text, city text, category text, description text NOT NULL,
  size text, qty integer NOT NULL DEFAULT 1, deadline date, budget text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','analysis','waiting_info','quote_sent','waiting_approval','approved','in_production','done','refused')),
  assignee text, notes text,
  quote jsonb NOT NULL DEFAULT '{}'::jsonb,
  quote_status text NOT NULL DEFAULT 'draft' CHECK (quote_status IN ('draft','sent','approved','refused')),
  final_price numeric, order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.discounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, code text UNIQUE,
  type text NOT NULL CHECK (type IN ('percent','fixed','free_shipping','bxgy')),
  automatic boolean NOT NULL DEFAULT false, value numeric NOT NULL DEFAULT 0,
  min_order numeric NOT NULL DEFAULT 0, max_uses integer, per_customer integer,
  categories text[] NOT NULL DEFAULT '{}', product_slugs text[] NOT NULL DEFAULT '{}',
  buy_qty integer, get_qty integer,
  starts_at timestamptz, ends_at timestamptz, active boolean NOT NULL DEFAULT true, uses integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.settings (key text PRIMARY KEY, value jsonb NOT NULL DEFAULT '{}'::jsonb, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer text NOT NULL, product text, rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text text, image text, status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','hidden')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, text text, link text, image_desktop text, image_mobile text,
  starts_at timestamptz, ends_at timestamptz, active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), question text NOT NULL, answer text NOT NULL, position integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, channel text NOT NULL, utm_campaign text,
  spend numeric NOT NULL DEFAULT 0, starts_at date, ends_at date, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.customer_profiles (
  email text PRIMARY KEY, tags text[] NOT NULL DEFAULT '{}', notes text, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.qr_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, kind text NOT NULL, layout text NOT NULL DEFAULT 'padrao',
  fg text NOT NULL DEFAULT '#000000', bg text NOT NULL DEFAULT '#ffffff', created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.dynamic_qrs ADD COLUMN IF NOT EXISTS order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL;
ALTER TABLE public.dynamic_qrs ADD COLUMN IF NOT EXISTS project text;

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['materials','product_materials','inventory_movements','custom_requests','discounts','settings','reviews','banners','faqs','campaigns','customer_profiles','qr_templates'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Admins manage %s" ON public.%I FOR ALL TO authenticated USING (public.has_role(auth.uid(),''admin'')) WITH CHECK (public.has_role(auth.uid(),''admin''))', t, t);
  END LOOP;
END $$;

-- Public custom-project form.
CREATE OR REPLACE FUNCTION public.submit_custom_request(_data jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r uuid;
BEGIN
  IF coalesce(length(trim(_data->>'name')),0) NOT BETWEEN 2 AND 100 THEN RAISE EXCEPTION 'Nome inválido'; END IF;
  IF coalesce(length(trim(_data->>'description')),0) NOT BETWEEN 5 AND 2000 THEN RAISE EXCEPTION 'Descrição inválida'; END IF;
  INSERT INTO public.custom_requests (name, phone, email, city, category, description, size, qty, deadline, budget)
  VALUES (trim(_data->>'name'), left(_data->>'phone',20), left(_data->>'email',255), left(_data->>'city',100), left(_data->>'category',80),
    trim(_data->>'description'), left(_data->>'size',40), greatest(1, least(10000, coalesce((_data->>'qty')::int,1))),
    nullif(_data->>'deadline','')::date, left(_data->>'budget',80))
  RETURNING id INTO r;
  RETURN r;
END $$;
REVOKE ALL ON FUNCTION public.submit_custom_request(jsonb) FROM public;
GRANT EXECUTE ON FUNCTION public.submit_custom_request(jsonb) TO anon, authenticated;

-- Approved custom project becomes a real order.
CREATE OR REPLACE FUNCTION public.convert_request_to_order(_id uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.custom_requests%ROWTYPE; o_id uuid; price numeric;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO c FROM public.custom_requests WHERE id=_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Projeto não encontrado'; END IF;
  IF c.order_id IS NOT NULL THEN RETURN c.order_id; END IF;
  price := coalesce(c.final_price, 0);
  IF price <= 0 THEN RAISE EXCEPTION 'Defina o preço final antes de converter'; END IF;
  INSERT INTO public.orders (customer_name, email, phone, channel, status, subtotal, total, notes)
  VALUES (c.name, c.email, c.phone, 'custom', 'pending_payment', price, price, 'Personalizado: ' || left(c.description, 500))
  RETURNING id INTO o_id;
  INSERT INTO public.order_items (order_id, product_name, qty, unit_price, unit_cost)
  VALUES (o_id, 'Personalizado — ' || coalesce(c.category,'Projeto'), 1, price, (c.quote->>'material')::numeric);
  INSERT INTO public.order_events (order_id, type, message, actor) VALUES (o_id, 'created', 'Criado a partir de personalizado aprovado', auth.uid());
  UPDATE public.custom_requests SET order_id=o_id, status='approved', quote_status='approved', updated_at=now() WHERE id=_id;
  PERFORM public.log_activity('converteu personalizado em pedido', 'custom_request', _id::text);
  RETURN o_id;
END $$;
REVOKE ALL ON FUNCTION public.convert_request_to_order(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.convert_request_to_order(uuid) TO authenticated;

-- Manual stock movement for products or materials.
CREATE OR REPLACE FUNCTION public.stock_move(_product_id uuid, _material_id uuid, _type text, _qty numeric, _note text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE delta numeric;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _type NOT IN ('entrada','ajuste','perda','defeito','uso_interno','devolucao') THEN RAISE EXCEPTION 'Tipo inválido'; END IF;
  delta := CASE WHEN _type IN ('entrada','devolucao') THEN abs(_qty) WHEN _type='ajuste' THEN _qty ELSE -abs(_qty) END;
  IF _product_id IS NOT NULL THEN
    UPDATE public.products SET stock = greatest(0, stock + delta::int) WHERE id=_product_id;
  ELSIF _material_id IS NOT NULL THEN
    UPDATE public.materials SET available_g = greatest(0, available_g + delta), updated_at=now() WHERE id=_material_id;
  ELSE RAISE EXCEPTION 'Informe produto ou material'; END IF;
  INSERT INTO public.inventory_movements (product_id, material_id, type, qty, note, actor) VALUES (_product_id, _material_id, _type, delta, left(_note,300), auth.uid());
  PERFORM public.log_activity('movimentou estoque (' || _type || ')', CASE WHEN _product_id IS NULL THEN 'material' ELSE 'product' END, coalesce(_product_id,_material_id)::text);
END $$;
REVOKE ALL ON FUNCTION public.stock_move(uuid,uuid,text,numeric,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.stock_move(uuid,uuid,text,numeric,text) TO authenticated;

-- Connected flows: paid order takes product stock, production ready consumes filament, cancel/refund returns stock.
CREATE OR REPLACE FUNCTION public.orders_inventory_sync() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE it record; pm record;
BEGIN
  IF NEW.payment_status='paid' AND NOT NEW.stock_applied AND NEW.status NOT IN ('cancelled','refunded') THEN
    FOR it IN SELECT product_id, qty FROM public.order_items WHERE order_id=NEW.id AND product_id IS NOT NULL LOOP
      UPDATE public.products SET stock = greatest(0, stock - it.qty) WHERE id=it.product_id;
      INSERT INTO public.inventory_movements (product_id, type, qty, order_id, note) VALUES (it.product_id,'venda',-it.qty,NEW.id,'Pedido #'||NEW.number);
    END LOOP;
    NEW.stock_applied := true;
  END IF;
  IF NEW.status IN ('cancelled','refunded') AND NEW.stock_applied THEN
    FOR it IN SELECT product_id, qty FROM public.order_items WHERE order_id=NEW.id AND product_id IS NOT NULL LOOP
      UPDATE public.products SET stock = stock + it.qty WHERE id=it.product_id;
      INSERT INTO public.inventory_movements (product_id, type, qty, order_id, note) VALUES (it.product_id,'devolucao',it.qty,NEW.id,'Pedido #'||NEW.number);
    END LOOP;
    NEW.stock_applied := false;
  END IF;
  IF NEW.production_status='ready' AND NOT NEW.material_applied THEN
    FOR pm IN SELECT m.material_id, sum(m.grams*i.qty) g FROM public.order_items i JOIN public.product_materials m ON m.product_id=i.product_id
              WHERE i.order_id=NEW.id GROUP BY m.material_id LOOP
      UPDATE public.materials SET available_g = greatest(0, available_g - pm.g), updated_at=now() WHERE id=pm.material_id;
      INSERT INTO public.inventory_movements (material_id, type, qty, order_id, note) VALUES (pm.material_id,'consumo',-pm.g,NEW.id,'Pedido #'||NEW.number);
    END LOOP;
    NEW.material_applied := true;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER orders_inventory_sync BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.orders_inventory_sync();

-- Checkout v2: coupons + traffic source.
CREATE OR REPLACE FUNCTION public.create_order_v2(_customer jsonb, _items jsonb, _payment_method text, _coupon text, _utm jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n bigint; o public.orders%ROWTYPE; d public.discounts%ROWTYPE; extra numeric := 0; ship numeric; src text;
BEGIN
  n := public.create_order(_customer, _items, _payment_method);
  SELECT * INTO o FROM public.orders WHERE number=n;
  ship := o.shipping;
  IF coalesce(trim(_coupon),'') <> '' THEN
    SELECT * INTO d FROM public.discounts WHERE upper(code)=upper(trim(_coupon)) AND active
      AND (starts_at IS NULL OR starts_at<=now()) AND (ends_at IS NULL OR ends_at>now())
      AND (max_uses IS NULL OR uses < max_uses) AND o.subtotal >= min_order;
    IF NOT FOUND THEN RAISE EXCEPTION 'Cupom inválido ou expirado'; END IF;
    extra := CASE d.type WHEN 'percent' THEN round(o.subtotal * least(d.value,100)/100, 2) WHEN 'fixed' THEN least(d.value, o.subtotal) ELSE 0 END;
    IF d.type='free_shipping' THEN ship := 0; END IF;
    UPDATE public.discounts SET uses = uses + 1 WHERE id=d.id;
  END IF;
  src := lower(coalesce(_utm->>'source',''));
  UPDATE public.orders SET coupon = nullif(upper(trim(_coupon)),''), discount = o.discount + extra, shipping = ship,
    total = greatest(0, o.subtotal - o.discount - extra + ship),
    utm = coalesce(_utm,'{}'::jsonb),
    channel = CASE WHEN src IN ('instagram','tiktok','google','whatsapp','facebook') THEN src WHEN src <> '' THEN 'outros' ELSE 'site' END
  WHERE id=o.id;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.create_order_v2(jsonb,jsonb,text,text,jsonb) FROM public;
GRANT EXECUTE ON FUNCTION public.create_order_v2(jsonb,jsonb,text,text,jsonb) TO anon, authenticated;
