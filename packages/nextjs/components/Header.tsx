import Link from "next/link";

export function Header() {
  return (
    <header className="vote-nav">
      <Link href="/">Голосование группы</Link>
      <nav>
        <Link href="/">Результаты</Link>
        <Link href="/vote">Бюллетень</Link>
      </nav>
    </header>
  );
}
