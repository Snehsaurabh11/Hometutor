// Puts a class or city picked on the landing page into the request form, which is uncontrolled.
export function fillRequest(name: "need" | "area", value: string) {
  const field = document.querySelector<HTMLInputElement>(`#request input[name="${name}"]`);
  if (field) field.value = value;
}
