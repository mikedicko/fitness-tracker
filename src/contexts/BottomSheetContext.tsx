import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface BottomSheetContextType {
  isAnySheetOpen: boolean;
  registerSheet: () => void;
  unregisterSheet: () => void;
}

const BottomSheetContext = createContext<BottomSheetContextType | null>(null);

export function BottomSheetProvider({ children }: { children: ReactNode }) {
  const [openSheetCount, setOpenSheetCount] = useState(0);

  const registerSheet = useCallback(() => {
    setOpenSheetCount((prev) => prev + 1);
  }, []);

  const unregisterSheet = useCallback(() => {
    setOpenSheetCount((prev) => Math.max(0, prev - 1));
  }, []);

  return (
    <BottomSheetContext.Provider
      value={{
        isAnySheetOpen: openSheetCount > 0,
        registerSheet,
        unregisterSheet,
      }}
    >
      {children}
    </BottomSheetContext.Provider>
  );
}

export function useBottomSheet() {
  const context = useContext(BottomSheetContext);
  if (!context) {
    throw new Error('useBottomSheet must be used within a BottomSheetProvider');
  }
  return context;
}
