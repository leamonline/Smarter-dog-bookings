// Only identify text worth reviewing. Never infer a diagnosis or rewrite a request.
const risk = /\b(allerg\w*|intoleran\w*|seizures?|epilep\w*|diabet\w*|heart murmur|medication|injur\w*|surgery|sore|bites?|biting|snaps?|aggressive|muzzle|panics?|terrified)\b/i;
const grooming = /\b(trim\w*|clip(?:ped|ping)?|scissor\w*|short(?:er)?|longer|leave|keep|avoid|use|prefer\w*|gentle|don['’]?t|do not|hates?)\b/i;
const feature = /\b(ears?|coat|fur|hair|tail|face|eyes?|paws?|nails?|legs?|feet|belly|beard|fringe|shampoo|conditioner|dryer|brush\w*|muzzle|trim|clipper\w*)\b/i;

export function suggestCare(text: string) {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map(part => part.trim()).filter(Boolean);
  const welfare = sentences.filter(part => risk.test(part)
    && !/\b(no|not|never|isn['’]t|doesn['’]t|hasn['’]t)\s+(?:any |known |longer |have )*(?:allerg\w*|bit\w*|aggressive|seizures?)\b/i.test(part));
  const routine = sentences.filter(part => !risk.test(part) && grooming.test(part) && feature.test(part));
  return [
    ...(welfare.length ? [{ kind: "welfare", text: welfare.join(" ") }] : []),
    ...(routine.length ? [{ kind: "grooming", text: routine.join(" ") }] : []),
  ];
}

export function suggestedDog(text: string, dogs: { id: string; name: string }[]) {
  if (dogs.length === 1) return dogs[0].id;
  const words = (value: string) => " " + value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
  const named = dogs.filter(dog => dog.name && words(text).includes(words(dog.name)));
  return named.length === 1 ? named[0].id : "";
}
