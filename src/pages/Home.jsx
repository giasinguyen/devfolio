import Hero from '../components/Hero'
import SelectedWork from '../components/SelectedWork'
import Lab from '../lab/Lab'
import { usePageMeta } from '../components/usePageMeta'
import { profile } from '../data/profile'

export default function Home() {
  usePageMeta(`${profile.name} — ${profile.title}`, 'Nguyễn Trần Gia Sĩ is a software developer in Ho Chi Minh City who builds web and mobile applications with Java, Spring Boot and React.')
  return (
    <>
      <Hero />
      <SelectedWork />
      <Lab />
    </>
  )
}
