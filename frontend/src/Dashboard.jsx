import React, { useContext, useMemo } from 'react';
import { GithubContext } from './context/GithubContext';
import Loading from './Loading';
import Error from './Error';
import ProfileCard from './components/ProfileCard';
import StatGrid from './components/StatGrid';
import Insights from './components/Insights';
import LanguageCard from './components/LanguageCard';
import TopicsCard from './components/TopicsCard';
import ActivityCard from './components/ActivityCard';
import HealthCard from './components/HealthCard';
import Timeline from './components/charts/Timeline';
import { reposPerYear } from './utils/timeline';
import People from './components/People';
import RepoExplorer from './components/RepoExplorer';
import Doughnut from './components/charts/Doughnut';
import Bar from './components/charts/Bar';

function Dashboard({ view }) {
  const { isLoading, isError, errMsg, githubUser, stars, forks, starLang, repos } = useContext(GithubContext);

  const timeline = useMemo(() => reposPerYear(repos), [repos]);

  if (isLoading) return <Loading />;
  if (isError || !githubUser.login) return <Error message={errMsg} />;

  if (view === 'repos') return <RepoExplorer />;

  return (
    <div className="fade-in">
      <div className="grid profile-layout section-gap">
        <div className="side">
          <ProfileCard />
          <div className="people-wrap"><People /></div>
        </div>
        <div className="stack">
          <StatGrid />
          <HealthCard />
          <div className="grid two-col">
            <Insights />
            <div className="stack">
              <LanguageCard />
              <TopicsCard />
            </div>
          </div>
          <ActivityCard />
        </div>
      </div>
      <div className="grid two-col section-gap">
        {Object.keys(starLang).length > 0 && <Doughnut data={starLang} title="Stars per Language" />}
        {stars.length > 0 && <Bar data={stars} type="starred" />}
      </div>
      <div className="grid two-col">
        {forks.length > 0 && <Bar data={forks} type="forked" />}
        {timeline.length > 0 && <Timeline data={timeline} />}
      </div>
    </div>
  );
}

export default Dashboard;
