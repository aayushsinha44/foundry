import type { People } from "@cadence/shared";
import { PeopleCard } from "../people/people-card";

const people: People = {
  members: [
    { userId: "maya", name: "Maya Fernandes", image: null, email: null, role: "owner" },
    { userId: "arjun", name: "Arjun Rao", image: null, email: null, role: "publisher" },
    { userId: "lena", name: "Lena Okafor", image: null, email: null, role: "editor" },
  ],
  invites: [{ token: "sample", name: "Tom", role: "viewer", expiresAt: new Date(Date.now() + 6 * 86_400_000).toISOString() }],
};

/** A space's people, as its owner sees them in Settings. */
export const SamplePeople = () => <PeopleCard people={people} isOwner me="maya" />;
