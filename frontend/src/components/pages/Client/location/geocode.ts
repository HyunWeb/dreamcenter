import { GetGeocode } from "@/api/postApi";
import i18n from "@/i18n";

export const geocode = async (address: string) => {
  const res = await GetGeocode(address);
  const { addresses } = res;
  if (!addresses.length) throw new Error(i18n.t("location.addressNotFound"));

  return {
    latitude: Number(addresses[0].y),
    longitude: Number(addresses[0].x),
  };
};
