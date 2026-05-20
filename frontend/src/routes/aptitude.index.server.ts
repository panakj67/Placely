import { listAptitudeCategories } from "@/server/aptitude.functions";

export function aptitudeLoader() {
  return listAptitudeCategories();
}
