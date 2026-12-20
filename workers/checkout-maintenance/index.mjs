// The service binding routes this request directly to the application Worker.
const maintenance = {
  async scheduled(_event, env) {
    if (!env.CHECKOUT_CRON_SECRET)
      throw new Error("Missing maintenance secret");
    const request = new Request(
      "https://affinote.site/api/internal/checkout-maintenance",
      {
        method: "POST",
        redirect: "manual",
        headers: { Authorization: "Bearer " + env.CHECKOUT_CRON_SECRET },
      },
    );
    const response = await env.APP.fetch(request);
    if (!response.ok)
      throw new Error("Checkout maintenance HTTP " + response.status);
    const { failed } = await response.json();
    if (failed !== 0) throw new Error("Checkout jobs need review");
  },
};

export default maintenance;
