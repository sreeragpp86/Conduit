// ⚠️ Critical: @xyflow/react base styles MUST be imported here or the canvas breaks
import '@xyflow/react/dist/style.css';
import { AppShell } from '@/components/layout/AppShell';
import { ToasterProvider } from '@/components/ui/Toaster';

export default function Page() {
  return (
    <ToasterProvider>
      <AppShell />
    </ToasterProvider>
  );
}