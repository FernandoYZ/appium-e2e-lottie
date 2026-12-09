import * as allure from "allure-js-commons";

/** A numbered step of a test case ("1. Abrir Lottie"): the Allure report reads like a manual test case. */
export async function step<T>(name: string, body: () => Promise<T>): Promise<T> {
  return await allure.step(name, body);
}
