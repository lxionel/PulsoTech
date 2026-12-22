import { Product } from "@/types";
import catalog from "./catalog-build.json";

export const STORE_SETTINGS = {
  name: "PulsoTech",
  whatsappNumber: "51902329200",
  currencySymbol: "S/ ",
  currencyCode: "PEN",
  social: {
    instagram: "https://www.instagram.com/pulsotech_store/",
    tiktok: "https://www.tiktok.com/@pulsotech_store",
    facebook: "https://www.facebook.com/profile.php?id=61597530470549",
  },
};

export const PRODUCTS: Product[] = catalog as Product[];
