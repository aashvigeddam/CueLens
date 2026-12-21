import { Fragment } from "react"

/** A headline whose words rise in one after another, once, on load.
 *  Lines are separated by "\n". The words stay real text for readers and
 *  search; only their entrance is staggered. */
export function Words({ text, start = 0 }: { text: string; start?: number }) {
  let i = start
  const lines = text.split("\n")
  return (
    <>
      {lines.map((line, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {line.split(" ").map((w, k) => (
            <Fragment key={k}>
              {k > 0 && " "}
              <span className="word" style={{ "--w": i++ } as React.CSSProperties}>
                {w}
              </span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </>
  )
}
