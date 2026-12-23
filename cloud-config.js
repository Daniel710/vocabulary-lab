// Public browser configuration only. Never put a secret or service role key here.
const cloudConfig = {
  url: "https://rlbpbhpkdcwkhelakmiw.supabase.co",
  publishableKey: "sb_publishable_rf_Lbv1nAz43MmFH4BXUSg_Aqdz13pQ",
  jwks: {
    keys: [
      {
        alg: "ES256",
        crv: "P-256",
        ext: true,
        key_ops: ["verify"],
        kid: "1fdf318e-dcd8-413f-a221-a4b119b8299c",
        kty: "EC",
        use: "sig",
        x: "Ap6nFj1f057UtZvEGgNxFo-85zkg3ewAJFpm2Lk1ixA",
        y: "q1sVrOma7JPqO3uGnaFyIL3XeAt6KXIYDa4okENJtN8",
      },
    ],
  },
};
