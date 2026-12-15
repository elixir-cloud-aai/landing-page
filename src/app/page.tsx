import HomeComponent from '@/components/home';
import type { Metadata } from 'next';
import { FC } from 'react';

export const metadata: Metadata = {
  // The home page leads with the site name, without the title template.
  // Title and description say the mission and the vision of the page.
  title: {
    absolute:
      'ELIXIR On-Cloud: blueprints for compute federation in the life sciences',
  },
  description:
    'Blueprints for standards-based compute federation in the life sciences. Analyses travel to the data, wherever it lives – and its owners stay in control.',
};

const HomePage: FC = () => {
  return <HomeComponent />;
};

export default HomePage;
