import { MotionConfig } from "motion/react";
import {
  Backdrop,
  BottomBar,
  Footer,
  Masthead,
  ScrollProgress,
  TourGuide,
} from "./components/molecules/common";
import {
  ContactSection,
  ExperienceSection,
  HeroSection,
  ProjectSection,
  SkillSection,
} from "./pages";

function App() {
  return (
    // Honour the OS "reduce motion" setting for every animation.
    <MotionConfig reducedMotion="user">
      <Backdrop />
      <ScrollProgress />
      <Masthead />

      {/* Desktop: leave room for the right-side nav rail. */}
      <main className="relative overflow-x-clip lg:pr-8">
        <HeroSection />
        <SkillSection />
        <ExperienceSection />
        <ProjectSection />
        <ContactSection />
      </main>

      <Footer />
      <BottomBar />
      <TourGuide />
    </MotionConfig>
  );
}

export default App;
