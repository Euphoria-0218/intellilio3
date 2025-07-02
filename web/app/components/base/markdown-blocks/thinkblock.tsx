import React, { useEffect, useRef, useState } from 'react'
const hasEndThink = (children: any): boolean => {
  if (typeof children === 'string')
    return children.includes('[ENDTHINKFLAG]')

  if (Array.isArray(children))
    return children.some(child => hasEndThink(child))

  if (children?.props?.children)
    return hasEndThink(children.props.children)

  return false
}

const removeEndThink = (children: any): any => {
  if (typeof children === 'string')
    return children.replace('[ENDTHINKFLAG]', '')

  if (Array.isArray(children))
    return children.map(child => removeEndThink(child))

  if (children?.props?.children) {
    return React.cloneElement(
      children,
      {
        ...children.props,
        children: removeEndThink(children.props.children),
      },
    )
  }

  return children
}

const useThinkTimer = (children: any) => {
  const [startTime] = useState(Date.now())
  const [elapsedTime, setElapsedTime] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      if (!isComplete)
        setElapsedTime(Math.floor((Date.now() - startTime) / 100) / 10)
    }, 100)

    return () => {
      if (timerRef.current)
        clearInterval(timerRef.current)
    }
  }, [startTime, isComplete])

  useEffect(() => {
    if (hasEndThink(children)) {
      setIsComplete(true)
      if (timerRef.current)
        clearInterval(timerRef.current)
    }
  }, [children])

  return { elapsedTime, isComplete }
}

export const ThinkBlock = ({ children, ...props }: any) => {
  const { elapsedTime, isComplete } = useThinkTimer(children)
  const displayContent = removeEndThink(children)

  if (!(props['data-think'] ?? false))
    return (<details {...props}>{children}</details>)

  return (
    <details {...(!isComplete && { open: true })} className="group">
      <summary className="text-muted-foreground font-bold list-none pl-2 flex items-center cursor-pointer select-none whitespace-nowrap">
        <div className="shrink-0 flex items-center">
          <svg
            className="w-3 h-3 mr-2 transition-transform duration-500 group-open:rotate-90"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
          <span className="text-sm">
            {isComplete ? `思考完成😄` : `思考中💭`}
            <span className="text-xs ml-1 opacity-80"> {elapsedTime.toFixed(1)}s </span>
          </span>
        </div>
      </summary>
      <div className="text-muted-foreground p-3 ml-2 bg-muted/50 border-l border-primary/30">
        {displayContent}
      </div>
    </details>
  )
}

export default ThinkBlock