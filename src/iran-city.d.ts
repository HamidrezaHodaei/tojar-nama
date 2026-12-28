declare module "iran-city" {
  export function allProvinces(): { id: number; name: string }[];
  export function citiesOfProvince(id: number): { name: string }[];
}
