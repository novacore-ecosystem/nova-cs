import { chatCall } from "@/shared/chat/chat.http";

export interface StaffSuggestion {
  id: string;
  username: string;
  displayName: string;
}

/** Looks up colleagues by name; the account service needs at least two characters */
export async function searchStaff(
  keyword: string,
): Promise<StaffSuggestion[]> {
  const params = new URLSearchParams({ keyword: keyword.trim(), limit: "10" });

  return chatCall<StaffSuggestion[]>(
    `/users/suggestions?${params}`,
    undefined,
    "/api/accounts");
}
