CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  category text,
  collection text,
  tags text[] NOT NULL DEFAULT '{}',
  images text[] NOT NULL DEFAULT '{}',
  videos text[] NOT NULL DEFAULT '{}',
  price numeric(12,2) NOT NULL DEFAULT 0,
  compare_at numeric(12,2),
  cost numeric(12,2),
  sku text,
  barcode text,
  stock integer NOT NULL DEFAULT 0,
  weight_g numeric(10,2),
  dimensions text,
  material text,
  color text,
  production_hours numeric(8,2),
  extra_days integer NOT NULL DEFAULT 0,
  is_physical boolean NOT NULL DEFAULT true,
  is_custom boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('active','draft','archived')),
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage products" ON public.products FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER products_touch BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name text NOT NULL,
  options jsonb NOT NULL DEFAULT '{}',
  sku text,
  price numeric(12,2),
  stock integer NOT NULL DEFAULT 0,
  image text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX product_variants_product_idx ON public.product_variants(product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT ALL ON public.product_variants TO service_role;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage variants" ON public.product_variants FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number bigint GENERATED ALWAYS AS IDENTITY (START WITH 1001) UNIQUE,
  customer_name text NOT NULL,
  email text,
  phone text,
  address jsonb NOT NULL DEFAULT '{}',
  channel text NOT NULL DEFAULT 'site',
  payment_method text NOT NULL DEFAULT 'pix',
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','refunded')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','pending_payment','paid','in_production','ready','shipped','delivered','cancelled','refunded')),
  production_status text NOT NULL DEFAULT 'waiting' CHECK (production_status IN ('waiting','queue','printing','finishing','review','ready')),
  production jsonb NOT NULL DEFAULT '{}',
  subtotal numeric(12,2) NOT NULL DEFAULT 0,
  discount numeric(12,2) NOT NULL DEFAULT 0,
  shipping numeric(12,2) NOT NULL DEFAULT 0,
  total numeric(12,2) NOT NULL DEFAULT 0,
  tracking_code text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_created_idx ON public.orders(created_at DESC);
CREATE INDEX orders_status_idx ON public.orders(status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage orders" ON public.orders FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER orders_touch BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  variant text,
  qty integer NOT NULL CHECK (qty > 0),
  unit_price numeric(12,2) NOT NULL,
  unit_cost numeric(12,2),
  image text
);
CREATE INDEX order_items_order_idx ON public.order_items(order_id);
CREATE INDEX order_items_product_idx ON public.order_items(product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage order items" ON public.order_items FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.order_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  type text NOT NULL,
  message text NOT NULL,
  actor uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_events_order_idx ON public.order_events(order_id);
GRANT SELECT ON public.order_events TO authenticated;
GRANT ALL ON public.order_events TO service_role;
ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read order events" ON public.order_events FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor uuid,
  actor_email text,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activity_log_created_idx ON public.activity_log(created_at DESC);
GRANT SELECT ON public.activity_log TO authenticated;
GRANT ALL ON public.activity_log TO service_role;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read activity" ON public.activity_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.log_activity(_action text, _entity text, _entity_id text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.activity_log (actor, actor_email, action, entity, entity_id)
  VALUES (auth.uid(), (SELECT email FROM public.profiles WHERE id = auth.uid()), _action, _entity, _entity_id);
$$;
REVOKE ALL ON FUNCTION public.log_activity(text,text,text) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.products_audit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN PERFORM public.log_activity('criou o produto ' || NEW.name, 'product', NEW.id::text);
  ELSIF TG_OP = 'DELETE' THEN PERFORM public.log_activity('excluiu o produto ' || OLD.name, 'product', OLD.id::text); RETURN OLD;
  ELSIF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN PERFORM public.log_activity('excluiu o produto ' || NEW.name, 'product', NEW.id::text);
  ELSIF NEW.price IS DISTINCT FROM OLD.price THEN PERFORM public.log_activity('alterou o preço de ' || NEW.name || ' para R$ ' || NEW.price, 'product', NEW.id::text);
  ELSIF NEW.stock IS DISTINCT FROM OLD.stock THEN PERFORM public.log_activity('ajustou o estoque de ' || NEW.name || ' para ' || NEW.stock, 'product', NEW.id::text);
  ELSE PERFORM public.log_activity('editou o produto ' || NEW.name, 'product', NEW.id::text);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER products_audit_trg AFTER INSERT OR UPDATE OR DELETE ON public.products FOR EACH ROW EXECUTE FUNCTION public.products_audit();

-- Public checkout: prices come from the products table, never from the browser.
CREATE OR REPLACE FUNCTION public.create_order(_customer jsonb, _items jsonb, _payment_method text)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  o_id uuid; o_num bigint; it jsonb; p public.products%ROWTYPE; q int;
  sub numeric := 0; disc numeric := 0; ship numeric := 0;
BEGIN
  IF coalesce(length(trim(_customer->>'name')),0) NOT BETWEEN 2 AND 100 THEN RAISE EXCEPTION 'Nome inválido'; END IF;
  IF coalesce(length(_customer->>'email'),0) > 255 OR coalesce(length(_customer->>'phone'),0) > 20 THEN RAISE EXCEPTION 'Contato inválido'; END IF;
  IF _payment_method NOT IN ('pix','card') THEN RAISE EXCEPTION 'Pagamento inválido'; END IF;
  IF jsonb_typeof(_items) <> 'array' OR jsonb_array_length(_items) = 0 OR jsonb_array_length(_items) > 50 THEN RAISE EXCEPTION 'Carrinho inválido'; END IF;

  INSERT INTO public.orders (customer_name, email, phone, address, payment_method, status)
  VALUES (trim(_customer->>'name'), _customer->>'email', _customer->>'phone',
          coalesce(_customer->'address','{}'::jsonb), _payment_method, 'pending_payment')
  RETURNING id, number INTO o_id, o_num;

  FOR it IN SELECT * FROM jsonb_array_elements(_items) LOOP
    q := greatest(1, least(99, coalesce((it->>'qty')::int, 1)));
    SELECT * INTO p FROM public.products WHERE slug = it->>'slug' AND status = 'active' AND deleted_at IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'Produto indisponível: %', it->>'slug'; END IF;
    INSERT INTO public.order_items (order_id, product_id, product_name, variant, qty, unit_price, unit_cost, image)
    VALUES (o_id, p.id, p.name, left(it->>'variant', 80), q, p.price, p.cost, p.images[1]);
    sub := sub + p.price * q;
  END LOOP;

  IF _payment_method = 'pix' THEN disc := round(sub * 0.05, 2); END IF;
  IF sub < 199 THEN ship := 24.90; END IF;
  UPDATE public.orders SET subtotal = sub, discount = disc, shipping = ship, total = sub - disc + ship WHERE id = o_id;
  INSERT INTO public.order_events (order_id, type, message) VALUES (o_id, 'created', 'Pedido criado pela loja');
  RETURN o_num;
END $$;
REVOKE ALL ON FUNCTION public.create_order(jsonb,jsonb,text) FROM public;
GRANT EXECUTE ON FUNCTION public.create_order(jsonb,jsonb,text) TO anon, authenticated;

-- Admin order workflow: one call updates status, timeline and activity log together.
CREATE OR REPLACE FUNCTION public.order_action(_order_id uuid, _action text, _payload jsonb DEFAULT '{}')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.orders%ROWTYPE; msg text;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pedido não encontrado'; END IF;

  CASE _action
    WHEN 'mark_paid' THEN
      UPDATE public.orders SET payment_status='paid', status = CASE WHEN status IN ('new','pending_payment') THEN 'paid' ELSE status END WHERE id=_order_id;
      msg := 'Pagamento aprovado';
    WHEN 'start_production' THEN
      UPDATE public.orders SET status='in_production', production_status = CASE WHEN production_status='waiting' THEN 'queue' ELSE production_status END WHERE id=_order_id;
      msg := 'Produção iniciada';
    WHEN 'production_status' THEN
      IF (_payload->>'value') NOT IN ('waiting','queue','printing','finishing','review','ready') THEN RAISE EXCEPTION 'Status inválido'; END IF;
      UPDATE public.orders SET production_status=_payload->>'value',
        status = CASE WHEN _payload->>'value'='ready' AND status IN ('paid','in_production','new','pending_payment') THEN 'ready'
                      WHEN _payload->>'value' IN ('queue','printing','finishing','review') AND status IN ('paid','new','pending_payment') THEN 'in_production'
                      ELSE status END
        WHERE id=_order_id;
      msg := CASE _payload->>'value' WHEN 'queue' THEN 'Entrou na fila de impressão' WHEN 'printing' THEN 'Impressão iniciada'
        WHEN 'finishing' THEN 'Em acabamento' WHEN 'review' THEN 'Em revisão' WHEN 'ready' THEN 'Produção concluída' ELSE 'Produção aguardando' END;
    WHEN 'save_production' THEN
      UPDATE public.orders SET production = coalesce(_payload->'production','{}'::jsonb) WHERE id=_order_id;
      msg := 'Dados de produção atualizados';
    WHEN 'mark_produced' THEN
      UPDATE public.orders SET production_status='ready', status='ready' WHERE id=_order_id;
      msg := 'Produção concluída';
    WHEN 'add_tracking' THEN
      UPDATE public.orders SET tracking_code = left(_payload->>'code', 60) WHERE id=_order_id;
      msg := 'Rastreio adicionado: ' || left(_payload->>'code', 60);
    WHEN 'mark_shipped' THEN
      UPDATE public.orders SET status='shipped' WHERE id=_order_id;
      msg := 'Despachado';
    WHEN 'mark_delivered' THEN
      UPDATE public.orders SET status='delivered' WHERE id=_order_id;
      msg := 'Entregue';
    WHEN 'cancel' THEN
      UPDATE public.orders SET status='cancelled' WHERE id=_order_id;
      msg := 'Pedido cancelado';
    WHEN 'refund' THEN
      UPDATE public.orders SET status='refunded', payment_status='refunded' WHERE id=_order_id;
      msg := 'Pedido reembolsado';
    WHEN 'note' THEN
      UPDATE public.orders SET notes = left(_payload->>'notes', 2000) WHERE id=_order_id;
      msg := 'Observação atualizada';
    ELSE RAISE EXCEPTION 'Ação inválida';
  END CASE;

  INSERT INTO public.order_events (order_id, type, message, actor) VALUES (_order_id, _action, msg, auth.uid());
  PERFORM public.log_activity(msg || ' no pedido #' || o.number, 'order', _order_id::text);
END $$;
REVOKE ALL ON FUNCTION public.order_action(uuid,text,jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.order_action(uuid,text,jsonb) TO authenticated;

INSERT INTO public.products (slug, name, category, price, compare_at, stock, material, dimensions, weight_g, status, tags) VALUES
 ('suporte-controle-orbit','Suporte de Controle Orbit','gamer',89.90,109.90,20,'PLA+ premium','12 x 10 x 14 cm',120,'active','{controle,setup}'),
 ('suporte-headset-arc','Suporte de Headset Arc','gamer',119.90,NULL,15,'PETG resistente','14 x 14 x 27 cm',260,'active','{headset,setup}'),
 ('dragao-low-poly','Dragão Low Poly','geek',149.90,NULL,8,'PLA silk','18 x 12 x 20 cm',190,'active','{dragao,decoracao}'),
 ('luminaria-hex','Luminária Hex','decoracao',129.90,149.90,12,'PLA translúcido','16 x 6 x 15 cm',180,'active','{luminaria}'),
 ('placa-nickname','Placa Nickname Personalizada','personalizados',99.90,NULL,0,'PLA+ premium','Até 25 x 6 cm',150,'active','{personalizado,nick}'),
 ('mini-arcade-8bit','Mini Arcade 8-Bit','geek',79.90,NULL,3,'PLA+ premium','7 x 7 x 12 cm',90,'active','{arcade,retro}'),
 ('vaso-twist','Vaso Geométrico Twist','decoracao',59.90,NULL,25,'PETG','10 x 10 x 13 cm',110,'active','{vaso}');
UPDATE public.products SET is_custom = true WHERE slug = 'placa-nickname';