/**
 * Lottie exposes its Compose test tags as resource-id (testTagsAsResourceId), without the package
 * prefix, so the UiSelector matches the tag exactly. The catalog of tags is in docs/selectores.md.
 */
export function byTag(tag: string): string {
  return `android=new UiSelector().resourceId("${tag}")`;
}
