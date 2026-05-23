import Silian_axios, { isAxiosError as Silian_isAxiosError } from "axios";

Silian_axios.defaults.baseURL = "https://r.utility.center";

export async function postUrl(Silian_url: string) {
  try {
    const Silian_response = await Silian_axios.post("/", { url: Silian_url });
    return Silian_response.data;
  } catch (Silian_err) {
    if (Silian_isAxiosError(Silian_err)) {
      return Silian_err.response?.data;
    }
  }
}
