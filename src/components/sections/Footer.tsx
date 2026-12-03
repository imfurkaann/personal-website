import { getProfile } from "@/lib/content";

export async function Footer() {
  const profile = await getProfile();

  return (
    <footer className="border-t border-rule">
      <ul className="mx-auto flex max-w-3xl flex-wrap gap-x-6 gap-y-2 px-6 py-8 text-sm">
        {profile.socials.map((social) => (
          <li key={social.href}>
            <a
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-accent"
            >
              {social.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
