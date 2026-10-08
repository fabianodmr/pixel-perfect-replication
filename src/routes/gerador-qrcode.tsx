import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * The standalone QR generator was retired: QR Codes are now created and
 * managed in the admin panel. Keep the old URL working by redirecting.
 */
export const Route = createFileRoute("/gerador-qrcode")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/qrcodes", replace: true });
  },
});
