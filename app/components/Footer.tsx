const Footer = () => {
  return (
    <footer className="relative z-10 px-6 pb-8 text-center text-sm leading-[22px] text-[#6b6b70] dark:text-[#8790a0]">
      Built by Marszy · Modified from{' '}
      <a
        href="https://github.com/aozaki-kuro/aozaki.cc"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-black dark:hover:text-zinc-200"
      >
        Aozaki
      </a>{' '}
      · © 2023–{new Date().getFullYear()}
    </footer>
  )
}
export default Footer
