import { GlassSections } from './components/GlassProps';
import { GlassCompiler } from './context/GlassCompiler';

export default function GlassCompilerLayout({ children }: { children: React.ReactNode }) {
  return (
    <GlassCompiler>
      <GlassSections>
        { children }
      </GlassSections>
    </GlassCompiler>
  );
}
