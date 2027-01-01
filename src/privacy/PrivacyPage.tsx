/* The privacy policy, as its own page of the game at /privacy. Change it whenever what the game
   collects changes, and move the effective date with it. */

import type { ReactNode } from 'react'
import Skyline from '../components/visuals/skyline/Skyline'
import { IconArrow } from '../components/ui/icons'

const EFFECTIVE = 'January 1, 2027'
const EMAIL = 'techoftomorrowsocials@gmail.com'
/** Every district lit, as the city looks once the game is finished. */
const LIT = [4, 4, 4, 4, 4, 4]

const link =
  'rounded text-glow underline decoration-glow/40 underline-offset-4 hover:decoration-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-glow'

function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-6 marker:text-white/40">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}

const Email = () => (
  <a href={`mailto:${EMAIL}`} className={`${link} break-words`}>
    {EMAIL}
  </a>
)

const SECTIONS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: 'collect',
    title: 'Information We Collect',
    body: (
      <>
        <p>An account is required to play the Game. We collect the following information.</p>
        <h3>Account information</h3>
        <List
          items={[
            'The name you enter when you create your account. It is shown to you in the Game, and you can change it in Settings. A first name or nickname is enough.',
            'Your email address.',
            'Your password, which is stored only in hashed form. We cannot read it.',
          ]}
        />
        <p>
          If sign-in with Google is offered and you choose to use it, Google provides our sign-in
          provider with your email address, name, profile picture link and Google account
          identifier. We do not receive your Google password.
        </p>
        <h3>Game information</h3>
        <List
          items={[
            'The parts of the Game you have completed and the stars you have earned.',
            'The difficulty level you have selected.',
            'Your answers and scores on the “Brain Scan” quizzes taken before and after the course, with the date and time of each attempt.',
          ]}
        />
        <h3>Technical information</h3>
        <p>
          Our hosting and database providers automatically record information such as IP address,
          browser type and the time of each request in server logs.
        </p>
        <h3>Messages you send us</h3>
        <p>
          If you or a parent contacts us by email, we receive the email address and anything
          included in the message.
        </p>
      </>
    ),
  },
  {
    id: 'use',
    title: 'How We Use Information',
    body: (
      <>
        <p>We use the information described above to:</p>
        <List
          items={[
            'create and secure your account;',
            'save your progress so that you can continue on this or another device;',
            'evaluate how effectively the course teaches, using quiz results in combined form. Reports we share do not identify individual players;',
            'respond to requests and help you regain access to your account; and',
            'prevent misuse of the Game and comply with legal obligations.',
          ]}
        />
        <p>
          We do not sell or rent personal information, display advertising, use advertising or
          tracking cookies, or build marketing profiles.
        </p>
      </>
    ),
  },
  {
    id: 'storage',
    title: 'Browser Storage',
    body: (
      <p>
        The Game uses your browser’s local storage to keep you signed in and to hold a copy of your
        progress and settings. This storage is necessary for the Game to work and is not used to
        track you across other websites. Signing out removes your saved progress from the browser
        once it has been sent to our database. You can also clear this storage at any time through
        your browser’s settings.
      </p>
    ),
  },
  {
    id: 'sharing',
    title: 'How Information Is Shared',
    body: (
      <>
        <p>
          Access to account information is limited to people who operate the Game on behalf of Tech
          of Tomorrow. We otherwise share information only with:
        </p>
        <List
          items={[
            'Supabase, which provides sign-in and database services in the United States;',
            'Vercel, which hosts the Game’s website;',
            'Google, if you choose to sign in with Google, and as our email provider when you write to us;',
            'an email delivery provider, solely to send messages about your account; and',
            'government authorities or other parties when required by law, or when necessary to protect the safety of any person.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children’s Privacy',
    body: (
      <>
        <p>
          The Game is designed for students in grades 6 through 8, including children under the age
          of 13. We collect only the information needed to operate the Game. Children should obtain
          permission from a parent, guardian or teacher before creating an account.
        </p>
        <p>
          A parent or guardian may review their child’s information, request its correction or
          deletion, or ask that we stop collecting it, by contacting us at <Email />. Where a school
          directs students to use the Game, the school may make these requests as well.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'Data Retention and Deletion',
    body: (
      <p>
        You can delete your account at any time in the Game’s Settings. This deletes your name,
        email address, saved progress and quiz results from our database right away and cannot be
        undone. Otherwise, we retain account and game information until you ask us to delete it or
        until we discontinue the Game. Copies held in backups and server logs expire according to
        our providers’ schedules.
      </p>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        Information is encrypted in transit between your browser and our providers, passwords are
        hashed, and database rules restrict each player to their own records. No online service can
        guarantee absolute security. We recommend using a password that you do not use elsewhere.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Your Choices and Rights',
    body: (
      <p>
        You may ask us for a copy of your information, or ask us to correct it. You can delete your
        account yourself in Settings or ask us to do it. Depending on where you live, you may have
        additional rights under applicable law. Before acting on a request, we may need to confirm
        your identity or a parent’s relationship to a child.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to This Policy',
    body: (
      <p>
        We may update this Privacy Policy from time to time. We will post the revised version on
        this page and update the effective date. If a change materially affects how we handle
        information, we will provide notice in the Game before the change takes effect.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact Us',
    body: (
      <>
        <p>Questions and requests about this Privacy Policy may be sent to:</p>
        <p>
          Tech of Tomorrow
          <br />
          <Email />
        </p>
      </>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-full">
      <header className="relative h-80 overflow-hidden border-b-2 border-white/15 sm:h-[26rem]">
        {/* Taller than the header, with the street below its edge: the city is narrower than a wide
            screen, and its ends show at street level. */}
        <div className="absolute inset-x-0 -bottom-24 h-[32rem]" aria-hidden>
          <Skyline lights={LIT} still zoom={1.2} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/85 via-navy-950/70 to-navy-950/90" />
        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-between px-5 pb-16 pt-6 sm:px-8">
          <a href="./" className="btn btn-ghost gap-2 self-start bg-navy-950/70">
            <IconArrow dir="left" className="h-5 w-5" /> Back to Lumen
          </a>
          <div>
            <h1 className="font-display text-4xl font-extrabold text-white sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-2 text-white/75">Effective {EFFECTIVE}</p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label="Contents" className="lg:sticky lg:top-8 lg:self-start">
          <p className="font-display font-bold text-white">Contents</p>
          <ol className="mt-3 space-y-1.5 border-l-2 border-white/15 pl-4">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="rounded text-white/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <main className="leading-relaxed">
          <p className="text-lg text-white/85">
            Lumen is an educational game about artificial intelligence operated by Tech of Tomorrow,
            a nonprofit organization (“Tech of Tomorrow,” “we,” “us” or “our”). This Privacy Policy
            explains what information we collect when you use Lumen (the “Game”), how we use and
            protect it, and the choices available to players, parents, guardians and schools.
          </p>
          {SECTIONS.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              className="mt-6 scroll-mt-6 rounded-3xl border-2 border-white/15 bg-navy-900 p-6 sm:p-8"
            >
              <h2 className="font-display text-2xl font-bold text-white">
                {i + 1}. {s.title}
              </h2>
              <div className="mt-4 space-y-4 text-white/85 [&_h3]:pt-2 [&_h3]:font-display [&_h3]:font-semibold [&_h3]:text-white">
                {s.body}
              </div>
            </section>
          ))}
          <p className="mt-8 text-center">
            <a href="./" className={link}>
              Back to Lumen
            </a>
          </p>
        </main>
      </div>
    </div>
  )
}
