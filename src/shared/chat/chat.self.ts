let _id: string | null = null;
let _name = "Staff";

/** Participant id and display name of the signed-in staff member */
export function setChatIdentity(id: string | null, name: string) {
  _id = id;
  _name = name;
}

export function getChatSelf() {
  return _id;
}

export function getChatSelfName() {
  return _name;
}
