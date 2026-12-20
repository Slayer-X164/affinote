import Avatar from "../_components/Avatar";
import { getCustomer } from "../customer";

export default async function AccountPage() {
  const user = await getCustomer();
  return (
    <div className="flex items-center gap-[1em] py-[1.3em]">
      <span className="size-[4em] shrink-0">
        <Avatar name={user.name || user.email} avatar={user.avatar} />
      </span>
      <div className="min-w-0 wrap-anywhere">
        <h2 className="text-[1.25em] font-[750] lg:font-[650]">
          {user.name || "Google account"}
        </h2>
        <p className="text-[.9em] text-(--muted)">{user.email}</p>
      </div>
    </div>
  );
}
