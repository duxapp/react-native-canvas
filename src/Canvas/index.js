import { forwardRef, memo, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas as CanvasSkia, Image, SkiaPictureView, useCanvasRef as useSkiaCanvasRef } from '@shopify/react-native-skia'
import { View } from 'react-native'
import { Canvas as CanvasPicture } from './CanvasPicture'
import { Canvas as CanvasImage } from './CanvasImage'

export const Canvas = memo(({ picture, ...props }) => {
  if (picture) {
    return <PictureView {...props} />
  }
  return <ImageView {...props} />
})

export const useCanvasRef = () => useRef(null)

export const defineCanvas = canvas => canvas
export const defineCanvasContext = ctx => ctx

const PictureView = forwardRef(({ onLayout, ...props }, ref) => {
  const pictureViewRef = useRef(null)
  const canvas = useMemo(() => new CanvasPicture(), [])

  const pictureData = canvas.usePicture()

  const refs = useRef({}).current
  refs.onLayout = onLayout

  useImperativeHandle(ref, () => ({
    getCanvas: async () => {
      if (!canvas.layout) {
        return new Promise(resolve => {
          refs.layoutCallback = () => {
            refs.layoutCallback = null
            resolve({
              canvas,
              size: canvas.layout
            })
          }
        })
      }
      return {
        canvas,
        size: canvas.layout
      }
    }
  }), [canvas, refs])

  const handleLayout = e => {
    const size = e.nativeEvent.layout
    canvas.setLayout(size)
    if (!refs.layoutInit) {
      refs.layoutInit = true
    } else {
      refs.onLayout?.(size)
    }
    setTimeout(() => {
      canvas.context.updateCanvas(null, pictureViewRef.current)
      refs.layoutCallback?.()
    }, 0)
  }

  return (
    <SkiaPictureView
      {...props}
      onLayout={handleLayout}
      ref={pictureViewRef}
      picture={pictureData}
    />
  )
})

const ImageView = forwardRef(({ onLayout, ...props }, ref) => {
  const [layout, setLayout] = useState({})
  const canvas = useMemo(() => new CanvasImage(), [])
  const image = canvas.useImage()
  const layoutCallback = useRef()

  const refs = useRef({}).current
  refs.onLayout = onLayout

  useImperativeHandle(ref, () => ({
    getCanvas: async () => {
      if (!canvas.layout) {
        return new Promise(resolve => {
          layoutCallback.current = () => {
            layoutCallback.current = null
            resolve({
              canvas,
              size: canvas.layout
            })
          }
        })
      }
      return {
        canvas,
        size: canvas.layout
      }
    }
  }), [canvas])

  const init = useRef(false)
  const canvasRef = useSkiaCanvasRef()

  useLayoutEffect(() => {
    canvasRef.current?.measure((_x, _y, width, height) => {
      if (!init.current) {
        init.current = true
        return
      }
      const nextLayout = { x: 0, y: 0, width, height }
      setLayout(nextLayout)
      canvas.setLayout(nextLayout)
      refs.onLayout?.(nextLayout)
    })
  }, [canvas, refs])

  if (layout.height && image) {
    return (
      <CanvasSkia
        {...props}
        ref={canvasRef}
      >
        <Image image={image} x={0} y={0} width={layout.width} height={layout.height} />
      </CanvasSkia>
    )
  }

  return (
    <View
      {...props}
      onLayout={e => {
        const nextLayout = e.nativeEvent.layout
        setLayout(nextLayout)
        canvas.setLayout(nextLayout)
        layoutCallback.current?.()
      }}
    />
  )
})
