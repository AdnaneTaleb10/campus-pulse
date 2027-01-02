import HeroSection from "../../components/client/home/HeroSection";
import StatisticsSection from "../../components/client/home/StatisticsSection";
import AboutSection from "../../components/client/home/AboutSection";
import DepartmentsSection from "../../components/client/home/DepartmentsSection";
import UpcomingEventsSection from "../../components/client/home/UpcomingEventsSection";
import ActivitiesSection from "../../components/client/home/ActivitiesSection";
import WhyJoinSection from "../../components/client/home/WhyJoinSection";
import HomeCTASection from "../../components/client/home/HomeCTASection";

function Home() {
  return (
    <>
      <title>CampusPulse, the university scientific club</title>
      <HeroSection />
      <StatisticsSection />
      <AboutSection />
      <DepartmentsSection />
      <UpcomingEventsSection />
      <ActivitiesSection />
      <WhyJoinSection />
      <HomeCTASection />
    </>
  );
}

export default Home;
