import { useAuthStore } from "../store/useAuthStore";

export function useRole() {
  const user = useAuthStore((state) => state.user);
  const roleNames = user?.roles.map((role) => role.name) ?? [];
  // Sesi lama (sebelum field kitchens ada) bisa tidak punya kitchens.
  const kitchens = user?.kitchens ?? [];

  const isAdmin = roleNames.includes("admin");
  const isAkuntan = roleNames.includes("akuntan_dapur");
  const isKepala = roleNames.includes("kepala_dapur");
  const isTengkulak = roleNames.includes("tengkulak");

  return {
    user,
    roleNames,
    kitchens,
    // Kepala & Akuntan Dapur cuma ditugaskan ke satu dapur.
    myKitchen: kitchens[0] ?? null,
    isAdmin,
    isAkuntan,
    // Kepala Dapur punya akses yang sama dengan Akuntan Dapur tapi hanya baca.
    isKepala: isKepala && !isAkuntan,
    isTengkulak,
    isDapurRole: isAkuntan || isKepala,
  };
}
