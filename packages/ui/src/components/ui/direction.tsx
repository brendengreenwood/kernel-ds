import * as React from "react"

// UI SDK has no direction provider: its components read the computed text
// direction from the DOM (the nearest `dir` attribute / CSS `direction`).
// These exports are kept as a small local context so existing consumers keep
// compiling. To change how UI SDK components behave, set `dir` on <html> or on
// a wrapping element; this provider alone does not change it.

type TextDirection = "ltr" | "rtl"

const DirectionContext = React.createContext<TextDirection>("ltr")

function DirectionProvider({
  direction = "ltr",
  children,
}: {
  /** The reading direction reported by `useDirection()`. */
  direction?: TextDirection
  children?: React.ReactNode
}) {
  return (
    <DirectionContext.Provider value={direction}>
      {children}
    </DirectionContext.Provider>
  )
}

function useDirection(): TextDirection {
  return React.useContext(DirectionContext)
}

export { DirectionProvider, useDirection }
