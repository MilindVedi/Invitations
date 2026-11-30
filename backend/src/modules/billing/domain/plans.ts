/**
 * The admin's ₹1 payment test (/test-a-payment, as JSMF's /testapayment): a
 * real order on this plan, paid through the real checkout, verify, webhook and
 * reconciliation paths. It has no site, so settling it activates nothing and
 * sends no receipt. Its plan key is what marks an order as a test everywhere
 * (admin analytics count it apart from revenue). Created on boot by
 * syncCatalogue; never sold to anyone else.
 */
export const PAYMENT_TEST_PLAN_KEY = 'PAYMENT_TEST';
export const PAYMENT_TEST_AMOUNT_MINOR = 100n;
