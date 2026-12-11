import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { carregarModelos } from './scene/modelos'

// os modelos 3D (GLB embutidos) sao carregados antes de montar a cena
carregarModelos().then(() => createRoot(document.getElementById('root')!).render(<App />))
