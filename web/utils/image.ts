import { BASE_CONSOLE_URL } from "@/config/config";

function processImageUrl(url : string){
    return BASE_CONSOLE_URL + url;
}

export { processImageUrl }