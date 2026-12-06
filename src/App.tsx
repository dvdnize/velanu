import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { Dictionary } from './pages/Dictionary';
import { Flashcards } from './pages/Flashcards';
import { Grammar } from './pages/Grammar';
import { Home } from './pages/Home';
import { Phrases } from './pages/Phrases';
import { Quiz } from './pages/Quiz';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Home />} />
          <Route path="/dictionary" element={<Dictionary />} />
          <Route path="/phrases" element={<Phrases />} />
          <Route path="/grammar" element={<Grammar />} />
          <Route path="/cards" element={<Flashcards />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
