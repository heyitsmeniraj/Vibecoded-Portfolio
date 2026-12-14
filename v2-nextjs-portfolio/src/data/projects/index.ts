import architecturalVisualization from './architectural-visualization.json';
import productVisualization from './product-visualization.json';
import environmentDesign from './environment-design.json';

export interface ProjectTranslation {
  projectTitle: string;
  projectDesc: string;
  softwareTitle: string;
  softwareList: string;
  nextTitle: string;
  nextProject: string;
}

export interface Project {
  id: string;
  category: string;
  image: string;
  images?: string[];
  nextProjectLink: string;
  translations: {
    en: ProjectTranslation;
    jp: ProjectTranslation;
  };
}

export const projectsByCategory = {
  'architectural-visualization': architecturalVisualization as Project[],
  'product-visualization': productVisualization as Project[],
  'environment-design': environmentDesign as Project[],
};

const projectsData: Project[] = [
  ...projectsByCategory['architectural-visualization'],
  ...projectsByCategory['product-visualization'],
  ...projectsByCategory['environment-design'],
];

export default projectsData;
