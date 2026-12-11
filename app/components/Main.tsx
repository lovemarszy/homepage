import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBookOpen,
  faMeteor,
  faFeatherPointed,
  faFilm,
  faEnvelope,
} from '@fortawesome/free-solid-svg-icons'
import { faTwitter, faGithub, faDiscord, faTelegram } from '@fortawesome/free-brands-svg-icons'
import Avatar from '#images/avatar.webp'

type Link = { name: string; href: string; icon: IconDefinition; rel?: string }

const links: Link[] = [
  { name: 'Blog', href: 'https://blog.loveur.life/', icon: faFeatherPointed },
  {
    name: 'Twitter',
    href: 'https://twitter.com/Marszy_Official',
    icon: faTwitter,
    rel: 'noopener noreferrer',
  },
  {
    name: 'GitHub',
    href: 'https://github.com/lovemarszy',
    icon: faGithub,
    rel: 'noopener noreferrer',
  },
  {
    name: 'Discord',
    href: 'https://discordapp.com/users/720870811287814165',
    icon: faDiscord,
    rel: 'me noopener noreferrer',
  },
  {
    name: 'Telegram',
    href: 'https://t.me/Marszy_channel',
    icon: faTelegram,
    rel: 'me noopener noreferrer',
  },
  { name: 'Email', href: 'mailto:marszy@loveur.life', icon: faEnvelope },
]

const linkClassName =
  'inline-flex size-12 items-center justify-center rounded-xl border border-transparent text-xl text-[#5f5f64] no-underline hover:border-black/10 hover:bg-white/70 hover:text-black focus-visible:outline-offset-2 dark:text-[#9aa3b2] dark:hover:border-white/[.12] dark:hover:bg-white/5 dark:hover:text-white'

const Main = () => {
  return (
    <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <Image
        className="mb-8 rounded-full shadow-[0_0_0_1px_rgba(0,0,0,.06),0_12px_32px_-12px_rgba(30,30,40,.35)] dark:shadow-[0_0_0_1px_rgba(255,255,255,.08),0_16px_48px_-16px_rgba(0,0,0,.9)]"
        src={Avatar}
        alt="Marszy's avatar"
        width={120}
        height={120}
        placeholder="blur"
        priority
      />
      <h1 className="mb-3 text-[32px] font-extrabold leading-10 text-[#1D1D1F] dark:text-[#eef1f6] md:text-[40px] md:leading-[44px]">
        [ Marszy ]
      </h1>
      <p className="mb-4 text-[17px] text-[#5f5f64] dark:text-[#9aa3b2] md:text-lg">
        Love what you love
      </p>
      <p className="mb-7 flex flex-wrap items-center justify-center gap-1.5 text-[15px] text-[#5f5f64] dark:text-[#9aa3b2]">
        <FontAwesomeIcon icon={faMeteor} aria-hidden="true" /> Astrophile /
        <FontAwesomeIcon icon={faBookOpen} aria-hidden="true" /> Bibliophile /
        <FontAwesomeIcon icon={faFilm} aria-hidden="true" /> Cinephile
      </p>

      <nav
        aria-label="Find Marszy"
        className="flex flex-wrap justify-center gap-1 min-[421px]:gap-2"
      >
        {links.map(link => (
          <a
            key={link.name}
            href={link.href}
            aria-label={link.name}
            title={link.name}
            className={linkClassName}
            {...(link.rel ? { target: '_blank', rel: link.rel } : {})}
          >
            <FontAwesomeIcon icon={link.icon} aria-hidden="true" />
          </a>
        ))}
      </nav>
    </main>
  )
}
export default Main
