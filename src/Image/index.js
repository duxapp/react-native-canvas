import { Skia } from '@shopify/react-native-skia'
import { Image as RNImage } from 'react-native'

export class Image {
  constructor() {
    this._listeners = {
      load: new Set(),
      error: new Set()
    }
    this._reset()
  }

  _listeners

  _reset() {
    this.data = {
      src: '',
      image: null,
      width: 0,
      height: 0
    }
    this._requestId = (this._requestId || 0) + 1
    this._error = null
    this._currentSrc = ''
    this._loading = false
    this._decoded = false
  }

  data

  _requestId = 0
  _error = null
  _currentSrc = ''
  _loading = false
  _decoded = false

  onload = null
  onerror = null
  onabort = null

  alt = ''

  get src() {
    return this.data.src
  }

  set src(value) {
    if (value === '' || value == null) {
      this._reset()
      return
    }

    this.data.src = value
    this.data.image = null
    this.data.width = 0
    this.data.height = 0
    this._error = null
    this._decoded = false
    this._loading = true

    const requestId = ++this._requestId

    this._resolveSource(value)
      .then(({ uri, bytes }) => this._loadSource({ uri, bytes, requestId }))
      .catch(error => {
        this._emitError(error, requestId)
      })
  }

  get complete() {
    return !!this.data.src && !this._loading
  }

  get currentSrc() {
    return this._currentSrc
  }

  get image() {
    return this.data.image
  }

  get width() {
    return this.data.width
  }

  get height() {
    return this.data.height
  }

  async decode() {
    if (this.data.image) {
      return
    }
    if (this._error) {
      throw this._error
    }
    if (!this.data.src) {
      throw new Error('Image has no src')
    }

    return new Promise((resolve, reject) => {
      const handleLoad = () => {
        cleanup()
        resolve()
      }
      const handleError = event => {
        cleanup()
        reject(event?.error || this._error || new Error('Image decode failed'))
      }
      const cleanup = () => {
        this.removeEventListener('load', handleLoad)
        this.removeEventListener('error', handleError)
      }
      this.addEventListener('load', handleLoad)
      this.addEventListener('error', handleError)
    })
  }

  addEventListener(type, listener) {
    const set = this._listeners[type]
    if (!set || typeof listener !== 'function') {
      return
    }
    set.add(listener)
  }

  removeEventListener(type, listener) {
    const set = this._listeners[type]
    if (!set || typeof listener !== 'function') {
      return
    }
    set.delete(listener)
  }

  _emit(type, event) {
    if (type === 'load') {
      this.onload?.(event)
    } else if (type === 'error') {
      this.onerror?.(event)
    } else if (type === 'abort') {
      this.onabort?.(event)
    }

    this._listeners[type]?.forEach(listener => {
      listener.call(this, event)
    })
  }

  _resolveSource(value) {
    if (typeof value === 'number') {
      const asset = RNImage.resolveAssetSource(value)
      const uri = asset?.uri
      if (!uri) {
        throw new Error('Failed to resolve local asset')
      }
      return Promise.resolve({ uri })
    }

    if (typeof value === 'string') {
      if (value.startsWith('data:')) {
        const base64Data = value.split(',')[1]
        return Promise.resolve({ bytes: decodeBase64(base64Data), uri: value })
      }
      return Promise.resolve({ uri: value })
    }

    throw new TypeError('Image.src must be a string or a local asset id')
  }

  _loadSource({ uri, bytes, requestId }) {
    this._currentSrc = uri || ''

    const dataPromise = bytes
      ? Promise.resolve(Skia.Data.fromBytes(bytes))
      : Skia.Data.fromURI(uri)

    return dataPromise.then(data => {
      if (requestId !== this._requestId) {
        return
      }
      const image = Skia.Image.MakeImageFromEncoded(data)
      if (!image) {
        throw new Error('Failed to decode image')
      }
      this.data.image = image
      this.data.width = image.width()
      this.data.height = image.height()
      this._loading = false
      this._decoded = true
      this._emit('load', createEvent('load', this))
    }).catch(error => {
      this._emitError(error, requestId)
    })
  }

  _emitError(error, requestId) {
    if (requestId !== this._requestId) {
      return
    }
    this.data.image = null
    this.data.width = 0
    this.data.height = 0
    this._loading = false
    this._decoded = false
    this._error = error instanceof Error ? error : new Error(String(error))
    this._emit('error', createEvent('error', this, this._error))
  }
}

function createEvent(type, target, error) {
  return {
    type,
    target,
    currentTarget: target,
    error,
    nativeEvent: error
  }
}

function decodeBase64(input) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const clean = String(input || '').replace(/[^A-Za-z0-9+/=]/g, '')
  const out = []

  for (let i = 0; i < clean.length; i += 4) {
    const c1 = chars.indexOf(clean[i])
    const c2 = chars.indexOf(clean[i + 1])
    const c3 = chars.indexOf(clean[i + 2])
    const c4 = chars.indexOf(clean[i + 3])

    const n = (c1 << 18) | (c2 << 12) | ((c3 & 63) << 6) | (c4 & 63)
    out.push((n >> 16) & 255)

    if (clean[i + 2] !== '=') {
      out.push((n >> 8) & 255)
    }
    if (clean[i + 3] !== '=') {
      out.push(n & 255)
    }
  }

  return Uint8Array.from(out)
}
