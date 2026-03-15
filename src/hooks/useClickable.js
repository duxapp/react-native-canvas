import { useEffect, useRef } from 'react'
import { PanResponder, Platform } from 'react-native'

const getWxAppEvent = (event, type, offset) => {
  const nativeEvent = event.nativeEvent
  const { timestamp, target, pageX, pageY, touches = [], changedTouches = [] } = nativeEvent

  const resolvePos = (pX, pY) => {
    if (!offset) {
      return { x: pX, y: pY }
    }
    return {
      x: pX - offset.x,
      y: pY - offset.y
    }
  }

  const normalizeTouch = item => {
    const { x, y } = resolvePos(item.pageX, item.pageY)
    return {
      identifier: item.identifier,
      pageX: item.pageX,
      pageY: item.pageY,
      clientX: x,
      clientY: y,
      x,
      y
    }
  }

  const detailPos = resolvePos(pageX, pageY)
  const normalizedTouches = touches.map(normalizeTouch)
  const normalizedChangedTouches = changedTouches.map(normalizeTouch)

  return {
    type,
    timeStamp: timestamp,
    nativeEvent,
    pageX,
    pageY,
    clientX: detailPos.x,
    clientY: detailPos.y,
    target: {
      id: target,
      dataset: {}
    },
    currentTarget: {
      id: target,
      dataset: {}
    },
    detail: {
      x: detailPos.x,
      y: detailPos.y
    },
    touches: normalizedTouches,
    changedTouches: normalizedChangedTouches,
    targetTouches: normalizedTouches,
    preventDefault() {},
    stopPropagation() {}
  }
}

export const useClickable = props => {
  const {
    onClick,
    onLongPress,
    onTouchStart,
    onTouchMove,
    onTouchCancel,
    onTouchEnd,
    ...restProps
  } = props

  if (
    !onClick &&
    !onLongPress &&
    !onTouchStart &&
    !onTouchMove &&
    !onTouchCancel &&
    !onTouchEnd
  ) {
    return props
  }

  const ref = useRef({
    startTimestamp: 0,
    props
  })

  useEffect(() => {
    ref.current.props = props
  })

  useEffect(() => {
    return () => {
    }
  }, [ref])

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => {
      const {
        onClick,
        onLongPress,
        onTouchStart,
        onTouchMove,
        onTouchCancel,
        onTouchEnd
      } = ref.current.props
      return !!(onClick || onLongPress || onTouchStart || onTouchMove || onTouchCancel || onTouchEnd)
    },
    onShouldBlockNativeResponder: () => false,
    onPanResponderGrant: evt => {
      const { onTouchStart } = ref.current.props
      const { pageX, pageY, locationX, locationY } = evt.nativeEvent
      ref.current.offset = {
        x: pageX - locationX,
        y: pageY - locationY
      }
      onTouchStart && onTouchStart(getWxAppEvent(evt, 'touchstart', ref.current.offset))
      ref.current.startTimestamp = evt.nativeEvent.timestamp
      ref.current.touches = 1
    },
    onPanResponderMove: evt => {
      const { onTouchMove, onTouchEnd, onTouchStart } = ref.current.props
      const currentTouches = evt.nativeEvent.touches.length

      if (ref.current.touches !== currentTouches) {
        onTouchEnd && onTouchEnd(getWxAppEvent(evt, 'touchend', ref.current.offset))
        onTouchStart && onTouchStart(getWxAppEvent(evt, 'touchstart', ref.current.offset))
        ref.current.touches = currentTouches
      }

      onTouchMove && onTouchMove(getWxAppEvent(evt, 'touchmove', ref.current.offset))
    },
    onPanResponderTerminationRequest: () => true,
    onPanResponderRelease: (evt, gestureState) => {
      const { onClick, onLongPress, onTouchEnd } = ref.current.props
      onTouchEnd && onTouchEnd(getWxAppEvent(evt, 'touchend', ref.current.offset))

      const endTimestamp = evt.nativeEvent.timestamp
      let gapTime = endTimestamp - ref.current.startTimestamp
      const hasMove = Math.abs(gestureState.dx) >= 3 || Math.abs(gestureState.dy) >= 3

      if (!hasMove) {
        if (Platform.OS === 'harmony') {
          const ms = Math.floor(gapTime / 1000)
          if (ms > 0) {
            const us = Math.floor(ms / 1000)
            if (us > 0 || ms > 10) {
              gapTime = ms
            }
          }
        }

        if (gapTime <= 350) {
          onClick && onClick(getWxAppEvent(evt, 'click', ref.current.offset))
        } else {
          onLongPress && onLongPress(getWxAppEvent(evt, 'longpress', ref.current.offset))
        }
      }
    },
    onPanResponderTerminate: evt => {
      const { onTouchCancel } = ref.current.props
      onTouchCancel && onTouchCancel(getWxAppEvent(evt, 'touchcancel', ref.current.offset))
    }
  })).current

  return {
    ...restProps,
    ...panResponder.panHandlers
  }
}
