// Jalankan: node --test lib/diagnosis/__tests__/product-stagnation.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { diagnoseBusiness } from "../../diagnosis-engine.js";

// Jawaban asli akun Kriya Rasa (versi formulir lama).
const kriyaRasaLama = {
  main_goal: "more_customers",
  order_surge: "easy",
  sales_sources: ["instagram", "whatsapp", "offline_store"],
  main_customers: ["online_customers", "organisations"],
  sales_trend_3m: "decreasing",
  viewer_behavior: "many_ask_few_buy",
  money_separation: "fully_separated",
  repeat_frequency: "rarely",
  biggest_challenge: "stagnant_sales",
  operational_obstacles: ["time"],
  financial_recording_habit: "daily",
};

const primary = (assessment) => diagnoseBusiness(assessment).primary_problem?.problem_type;

test("data lama Kriya Rasa tetap sama (tidak ada perubahan untuk jawaban lama)", () => {
  assert.equal(primary(kriyaRasaLama), "low_conversion");
});

test("Kriya Rasa dengan pilihan jawaban baru menghasilkan product_stagnation", () => {
  const baru = {
    ...kriyaRasaLama,
    viewer_behavior: "interested_but_product_dated",
    biggest_challenge: "product_lacks_variety",
    main_goal: "develop_products",
  };
  assert.equal(primary(baru), "product_stagnation");
});

test("perilaku pembeli 'produk mulai kurang diminati' saja sudah menjadi bukti kuat", () => {
  const hasil = diagnoseBusiness({
    ...kriyaRasaLama,
    viewer_behavior: "interested_but_product_dated",
  });
  assert.equal(hasil.primary_problem.problem_type, "product_stagnation");
});

test("tantangan produk saja hanya petunjuk, tidak cukup untuk menentukan masalah", () => {
  const hasil = diagnoseBusiness({
    viewer_behavior: "no_data",
    biggest_challenge: "product_lacks_variety",
  });
  assert.notEqual(hasil.primary_problem?.problem_type, "product_stagnation");
});

test("tantangan produk bersama tujuan mengembangkan produk menjadi bukti kuat", () => {
  const hasil = diagnoseBusiness({
    viewer_behavior: "no_data",
    biggest_challenge: "product_lacks_variety",
    main_goal: "develop_products",
  });
  assert.equal(hasil.primary_problem.problem_type, "product_stagnation");
});

test("tren penjualan menurun saja tidak pernah memunculkan product_stagnation", () => {
  const hasil = diagnoseBusiness({
    viewer_behavior: "no_data",
    sales_trend_3m: "decreasing",
  });
  assert.notEqual(hasil.primary_problem?.problem_type, "product_stagnation");
});

test("tantangan produk memenangkan seri nilai yang sama lewat preferensi tantangan", () => {
  const hasil = diagnoseBusiness({
    ...kriyaRasaLama,
    viewer_behavior: "many_ask_few_buy",
    biggest_challenge: "product_lacks_variety",
    main_goal: "develop_products",
  });
  assert.equal(hasil.primary_problem.problem_type, "product_stagnation");
});
