import Image from "next/image"
import Link from "next/link"
import { ContactButton } from "@/registry/contact-button/contact-button"
import { FloatingNav } from "@/registry/floating-nav/floating-nav"

const STROKE = { stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

// Hugeicons duotone: web-design-01 and web-design-02, the portfolio's Craft and Skills.
const CraftIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <path opacity={0.4} fill="currentColor" d="M4.29678 19.682C2.97876 18.364 2.97876 16.2426 2.97876 12C2.97876 7.75736 2.97876 5.63604 4.29678 4.31802C5.6148 3 7.73612 3 11.9788 3C16.2214 3 18.3427 3 19.6607 4.31802C20.4763 5.13363 20.7872 6.25685 20.9058 8H8.97876V20.974C6.64859 20.9038 5.25873 20.6439 4.29678 19.682Z" />
    <path {...STROKE} d="M2.97876 12C2.97876 7.75736 2.97876 5.63604 4.29678 4.31802C5.6148 3 7.73612 3 11.9788 3C16.2214 3 18.3427 3 19.6607 4.31802C20.9788 5.63604 20.9788 7.75736 20.9788 12C20.9788 16.2426 20.9788 18.364 19.6607 19.682C18.3427 21 16.2214 21 11.9788 21C7.73612 21 5.6148 21 4.29678 19.682C2.97876 18.364 2.97876 16.2426 2.97876 12Z" />
    <path {...STROKE} d="M3.47876 8H20.4788M12.9788 12L16.9788 12M12.9788 16H14.9788M8.97876 8V21" />
  </svg>
)
const SkillsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <path opacity={0.4} fill="currentColor" d="M8.00033 17.9751C5.69166 17.9088 4.31197 17.6658 3.35591 16.7757C2.04089 15.5514 2.04089 13.5809 2.04089 9.63997C2.04089 9.04238 2.02845 8.53326 2.01729 8.07664C1.99807 7.28991 1.98266 6.65903 2.04123 6H19.8152C19.8187 6.03934 19.8222 6.07857 19.8257 6.11775C19.9146 7.11582 20 8.07421 20 9.63997C20 11.0129 20 12.1467 19.9444 13.0932C19.3595 13 18.5874 13 17.5 13H12.5C10.6251 13 9.6877 13 9.03054 13.4775C8.8183 13.6317 8.63166 13.8183 8.47746 14.0305C8 14.6877 8 15.6251 8 17.5C8 17.6655 8 17.8237 8.00033 17.9751Z" />
    <path {...STROKE} d="M20 10.128C20 6.29644 20 4.38064 18.8284 3.19032C17.6569 2 15.7712 2 12 2H10C6.22876 2 4.34315 2 3.17157 3.19032C2 4.38064 2 6.29644 2 10.128C2 13.9596 2 15.8754 3.17157 17.0657C3.64118 17.5428 4.2255 17.8287 5 18" />
    <path {...STROKE} d="M22 17.5C22 15.6251 22 14.6877 21.5225 14.0305C21.3683 13.8183 21.1817 13.6317 20.9695 13.4775C20.3123 13 19.3749 13 17.5 13H12.5C10.6251 13 9.6877 13 9.03054 13.4775C8.8183 13.6317 8.63166 13.8183 8.47746 14.0305C8 14.6877 8 15.6251 8 17.5C8 19.3749 8 20.3123 8.47746 20.9695C8.63166 21.1817 8.8183 21.3683 9.03054 21.5225C9.6877 22 10.6251 22 12.5 22H17.5C19.3749 22 20.3123 22 20.9695 21.5225C21.1817 21.3683 21.3683 21.1817 21.5225 20.9695C22 20.3123 22 19.3749 22 17.5Z" />
    <path {...STROKE} d="M16.5 16L17.4199 16.7929C17.8066 17.1262 18 17.2929 18 17.5C18 17.7071 17.8066 17.8738 17.4199 18.2071L16.5 19M13.5 16L12.5801 16.7929C12.1934 17.1262 12 17.2929 12 17.5C12 17.7071 12.1934 17.8738 12.5801 18.2071L13.5 19M2.5 6H19.5" />
  </svg>
)

const LOGO = {
  default: "mouse:group-hover:opacity-0 group-active:opacity-0",
  hover: "opacity-0 mouse:group-hover:opacity-100 group-active:opacity-0!",
  pressed: "opacity-0 group-active:opacity-100",
}

/** The portfolio's logo, with its three states. */
const Logo = () => (
  <Link
    href="/"
    aria-label="ily2a/ui home"
    className="group relative block h-8 w-16 @max-xs:hidden shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
  >
    {Object.entries(LOGO).map(([state, className]) => (
      <Image key={state} src={`/logo/logo-${state}.svg`} alt="" width={64} height={32} className={`absolute inset-0 transition-opacity duration-80 ease-out ${className}`} />
    ))}
  </Link>
)

/** The bar in place, its two items gliding to sections of the page it's on. */
export function NavDemo({ craft, skills }: { craft: string; skills: string }) {
  return (
    // Without its logo where there's no room for it, like a card on a phone.
    <div className="@container flex w-full justify-center">
      <FloatingNav
        floating={false}
        aria-label="Example"
        start={<Logo />}
        items={[
          { label: "Craft", href: craft, icon: <CraftIcon /> },
          { label: "Skills", href: skills, icon: <SkillsIcon /> },
        ]}
        end={<ContactButton />}
      />
    </div>
  )
}
