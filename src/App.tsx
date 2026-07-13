import PopulationTrend from './components/PopulationTrend'
import './App.css'

function App() {
  return (
    <main className="container">
      <section className="hero-section">
        <h1>DataVista</h1>
        <p>
          A frontend-only React dashboard using public data and modern
          visualization libraries.
        </p>
      </section>

      <PopulationTrend />
    </main>
  )
}

export default App