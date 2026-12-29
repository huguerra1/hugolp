import type { ShapeName } from './scene/shapes'

export type Lang = 'pt' | 'en'

export const links = {
  github: 'https://github.com/huguerra1',
  lattes: 'http://lattes.cnpq.br/6439230323654554',
  anna: 'https://github.com/huguerra1/ANNA',
  // montado em partes para não aparecer pronto no código publicado
  email: ['hugofmourao', 'gmail.com'].join(String.fromCharCode(64)),
}

export type Project = {
  shape: ShapeName
  name: string
  text: string
  stack: string
  repo: string
  live?: string
  liveLabel?: string
}

type Entry = { when: string; title: string; place: string; text: string }

export type Content = {
  nav: { index: string; top: string; research: string; projects: string; journey: string; contact: string; skip: string; language: string }
  hero: { role: string; lead: string; projects: string }
  research: {
    title: string
    body: string[]
    stats: { value: string; label: string }[]
    stepsTitle: string
    steps: string
    note: string
  }
  anna: { title: string; body: string[]; facts: string[]; link: string }
  projects: { title: string; code: string; items: Project[] }
  journey: {
    title: string
    entries: Entry[]
    awardsTitle: string
    awards: { place: string; name: string }[]
    stackTitle: string
    stack: { group: string; items: string }[]
  }
  contact: { title: string; body: string; footer: string }
}

const repo = (name: string) => `${links.github}/${name}`

const tech = {
  toon: 'TypeScript · Three.js · WebRTC',
  car: 'Three.js · TensorFlow.js · OpenCV.js',
  wall: 'Python · Linux · WSL',
  orq: 'Python · MCP · PostgreSQL',
}

const languages = 'TypeScript, JavaScript, Python, PHP, Java, C, C++'
const web = 'Laravel, Angular, React, React Native, NestJS, Spring Boot, FastAPI, Prisma'
const ai = 'scikit-learn, XGBoost, TensorFlow, OpenCV, NumPy, Spectral Python'
const infra = 'PostgreSQL, MySQL, Oracle, Docker, Nginx, Linux, Git'

export const content: Record<Lang, Content> = {
  pt: {
    nav: {
      index: 'Índice da página',
      top: 'Início',
      research: 'Pesquisa',
      projects: 'Projetos',
      journey: 'Trajetória',
      contact: 'Contato',
      skip: 'Pular para o conteúdo',
      language: 'Switch to English',
    },
    hero: {
      role: 'Desenvolvedor full-stack',
      lead: 'Construo sistemas web e pesquiso o que a luz revela fora do visível, com IA e imagens hiperespectrais.',
      projects: 'Ver projetos',
    },
    research: {
      title: 'Cada pixel guarda um espectro inteiro.',
      body: [
        'Uma foto comum tem três cores. Um cubo hiperespectral tem centenas de bandas, e cada material deixa nelas uma assinatura própria.',
        'Na iniciação científica, uso essas assinaturas no infravermelho de ondas curtas (SWIR) para separar bactérias Staphylococcus aureus resistentes à meticilina (MRSA) das sensíveis (MSSA).',
      ],
      stats: [
        { value: '454 mil', label: 'espectros extraídos, aproximadamente' },
        { value: '0,96', label: 'melhor AUC ROC relatada, com XGBoost' },
      ],
      stepsTitle: 'Do cubo à classificação por pixel',
      steps: 'Calibração radiométrica → Região da amostra por Hough → SNV e Savitzky–Golay → Seleção de bandas → Árvore de decisão e XGBoost',
      note: 'Resultado experimental, sem validação clínica. As formas 3D desta página são ilustrativas. Etapa atual: data augmentation espectral para conjuntos de dados pequenos.',
    },
    anna: {
      title: 'ANNA procura mineração a partir do espaço.',
      body: [
        'Projeto de hackathon, feito em equipe. Um autoencoder aprende como é o Cerrado preservado no Parque Nacional das Emas.',
        'Depois ele analisa Niquelândia (GO), região de mineração de níquel. O que o modelo não consegue reconstruir foge do padrão e aparece como anomalia.',
      ],
      facts: ['Sensor NASA EMIT, na Estação Espacial Internacional', '285 bandas por pixel', 'Python e TensorFlow'],
      link: 'Ver o ANNA no GitHub',
    },
    projects: {
      title: 'Projetos',
      code: 'Código',
      items: [
        {
          shape: 'gamepad',
          name: 'Toon Clash',
          text: 'Jogo de luta 2.5D no navegador, com 11 personagens e modo online com rollback netcode.',
          stack: tech.toon,
          repo: repo('toon-clash'),
          live: 'https://huguerra1.github.io/toon-clash/',
          liveLabel: 'Jogar',
        },
        {
          shape: 'car',
          name: 'Gêmeo digital de carro',
          text: 'Fotos de um carro viram um modelo 3D no navegador: a IA acha o carro, a visão computacional recorta e mede.',
          stack: tech.car,
          repo: repo('n2-digital-twin-carro'),
          live: 'https://huguerra1.github.io/n2-digital-twin-carro/',
          liveLabel: 'Abrir demo',
        },
        {
          shape: 'terminals',
          name: 'Wallcode',
          text: 'Painel local que mostra o que cada agente de código está fazendo e avisa quando algum espera por você.',
          stack: tech.wall,
          repo: repo('wallcode'),
        },
        {
          shape: 'network',
          name: 'ORQ',
          text: 'Plataforma experimental que distribui tarefas entre agentes de IA, com contexto auditável via MCP.',
          stack: tech.orq,
          repo: repo('orq'),
        },
      ],
    },
    journey: {
      title: 'Trajetória',
      entries: [
        {
          when: 'nov 2026 – atual',
          title: 'Desenvolvedor Full-Stack',
          place: 'Sysout Tecnologia',
          text: 'Aplicações web com PHP, Laravel, Angular e PostgreSQL. Entrei como estagiário e fui efetivado em novembro de 2026.',
        },
        {
          when: '2025 – atual',
          title: 'Pesquisador de iniciação científica',
          place: 'AKCIT / CEIA-UFG e PUC Goiás',
          text: 'Aprendizado de máquina aplicado a imagens hiperespectrais de bactérias, com bolsa FAPEG.',
        },
        {
          when: '2 anos',
          title: 'Desenvolvedor freelancer',
          place: 'Autônomo',
          text: 'Sistemas sob demanda, em paralelo à graduação.',
        },
        {
          when: '3 semestres',
          title: 'Monitor de Algoritmos',
          place: 'PUC Goiás',
          text: 'Lógica, estruturas de dados e exercícios em C e C++.',
        },
        {
          when: '2023 – atual',
          title: 'Ciência da Computação',
          place: 'PUC Goiás',
          text: 'Bacharelado em andamento.',
        },
      ],
      awardsTitle: 'Competições',
      awards: [
        { place: '3º', name: 'Abóbora Contest' },
        { place: '4º', name: 'III Hackathon CodeCraft, Planeta Água' },
        { place: '26º', name: '23ª Maratona de Programação da UFU' },
      ],
      stackTitle: 'Tecnologias',
      stack: [
        { group: 'Linguagens', items: languages },
        { group: 'Web e mobile', items: web },
        { group: 'IA e visão', items: ai },
        { group: 'Dados e infraestrutura', items: infra },
      ],
    },
    contact: {
      title: 'Vamos conversar.',
      body: 'Estou em Goiânia e falo português, inglês e espanhol, os dois últimos em nível intermediário.',
      footer: 'Feito com React, Three.js e TSL.',
    },
  },
  en: {
    nav: {
      index: 'Page index',
      top: 'Start',
      research: 'Research',
      projects: 'Projects',
      journey: 'Journey',
      contact: 'Contact',
      skip: 'Skip to content',
      language: 'Mudar para português',
    },
    hero: {
      role: 'Full-stack developer',
      lead: 'I build web systems and research what light reveals beyond the visible, using AI and hyperspectral imaging.',
      projects: 'See projects',
    },
    research: {
      title: 'Every pixel holds a full spectrum.',
      body: [
        'An ordinary photo has three colors. A hyperspectral cube has hundreds of bands, and each material leaves its own signature across them.',
        'In my undergraduate research, I use those signatures in short-wave infrared (SWIR) to tell methicillin-resistant Staphylococcus aureus (MRSA) from susceptible strains (MSSA).',
      ],
      stats: [
        { value: '454k', label: 'spectra extracted, approximately' },
        { value: '0.96', label: 'best reported ROC AUC, with XGBoost' },
      ],
      stepsTitle: 'From cube to per-pixel classification',
      steps: 'Radiometric calibration → Sample region via Hough → SNV and Savitzky–Golay → Band selection → Decision tree and XGBoost',
      note: 'Experimental result, not clinically validated. The 3D shapes on this page are illustrative. Current stage: spectral data augmentation for small datasets.',
    },
    anna: {
      title: 'ANNA looks for mining from space.',
      body: [
        'A hackathon project, built as a team. An autoencoder learns what preserved Cerrado looks like in Emas National Park, Brazil.',
        'It then scans Niquelândia, a nickel mining region. Whatever the model fails to reconstruct breaks the pattern and shows up as an anomaly.',
      ],
      facts: ['NASA EMIT sensor, on the International Space Station', '285 bands per pixel', 'Python and TensorFlow'],
      link: 'See ANNA on GitHub',
    },
    projects: {
      title: 'Projects',
      code: 'Code',
      items: [
        {
          shape: 'gamepad',
          name: 'Toon Clash',
          text: 'A 2.5D fighting game in the browser, with 11 characters and online play using rollback netcode.',
          stack: tech.toon,
          repo: repo('toon-clash'),
          live: 'https://huguerra1.github.io/toon-clash/',
          liveLabel: 'Play',
        },
        {
          shape: 'car',
          name: 'Car digital twin',
          text: 'Photos of a car become a 3D model in the browser: AI finds the car, computer vision cuts it out and measures it.',
          stack: tech.car,
          repo: repo('n2-digital-twin-carro'),
          live: 'https://huguerra1.github.io/n2-digital-twin-carro/',
          liveLabel: 'Open demo',
        },
        {
          shape: 'terminals',
          name: 'Wallcode',
          text: 'A local dashboard that shows what each coding agent is doing and tells you when one is waiting for you.',
          stack: tech.wall,
          repo: repo('wallcode'),
        },
        {
          shape: 'network',
          name: 'ORQ',
          text: 'An experimental platform that routes tasks between AI agents, with auditable context over MCP.',
          stack: tech.orq,
          repo: repo('orq'),
        },
      ],
    },
    journey: {
      title: 'Journey',
      entries: [
        {
          when: 'Nov 2026 – present',
          title: 'Full-Stack Developer',
          place: 'Sysout Tecnologia',
          text: 'Web applications with PHP, Laravel, Angular and PostgreSQL. I joined as an intern and was hired in November 2026.',
        },
        {
          when: '2025 – present',
          title: 'Undergraduate researcher',
          place: 'AKCIT / CEIA-UFG and PUC Goiás',
          text: 'Machine learning on hyperspectral images of bacteria, funded by a FAPEG grant.',
        },
        {
          when: '2 years',
          title: 'Freelance developer',
          place: 'Self-employed',
          text: 'Custom systems, alongside my degree.',
        },
        {
          when: '3 semesters',
          title: 'Algorithms teaching assistant',
          place: 'PUC Goiás',
          text: 'Logic, data structures and exercises in C and C++.',
        },
        {
          when: '2023 – present',
          title: 'BSc in Computer Science',
          place: 'PUC Goiás',
          text: 'In progress.',
        },
      ],
      awardsTitle: 'Competitions',
      awards: [
        { place: '3rd', name: 'Abóbora Contest' },
        { place: '4th', name: '3rd CodeCraft Hackathon, Planeta Água' },
        { place: '26th', name: '23rd UFU Programming Marathon' },
      ],
      stackTitle: 'Technologies',
      stack: [
        { group: 'Languages', items: languages },
        { group: 'Web and mobile', items: web },
        { group: 'AI and vision', items: ai },
        { group: 'Data and infrastructure', items: infra },
      ],
    },
    contact: {
      title: "Let's talk.",
      body: 'I am based in Goiânia, Brazil. I speak Portuguese, plus intermediate English and Spanish.',
      footer: 'Built with React, Three.js and TSL.',
    },
  },
}
