export type PickedLocation = {
  latitude: number;
  longitude: number;
  address?: string;
};

let resolver: ((v: PickedLocation | null) => void) | null = null;

export function setLocationPickerResolver(
  fn: ((v: PickedLocation | null) => void) | null,
) {
  resolver = fn;
}

export function resolvePickedLocation(v: PickedLocation | null) {
  if (resolver) {
    const r = resolver;
    resolver = null;
    r(v);
  }
}
