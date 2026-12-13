export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 128;

export type ContactAccount = {
  email: string;
  activity: { id: number; loggedInAt: number; loggedOutAt: number | null }[];
};
