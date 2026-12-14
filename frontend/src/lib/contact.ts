// Shared shape of the enquiry action result. Kept outside the "use server"
// module because that file may only export async functions.
export type ContactState = {
  status: "idle" | "sent" | "error";
};

export const initialContactState: ContactState = { status: "idle" };
