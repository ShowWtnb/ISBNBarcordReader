import React, { useEffect, useRef } from 'react'
import Quagga, { QuaggaJSResultObject } from '@ericblade/quagga2'
import { Container, Video, ScanMarker, Marker, Info } from './Scanner.styles'
import { isValidIsbn13 } from '@/utils/isbn'
import { IconButton, Tooltip } from '@mui/material'
import { Close } from '@mui/icons-material'
import { SCANNER_RETRY_COUNT_MAX } from '../const'

type ScannerProps = {
  receiveIsbn: (isbn: string) => void
  receiveError: (message: string) => void
  onCanceled: () => void
}

const Scanner: React.FC<ScannerProps> =({ receiveIsbn, receiveError, onCanceled }) => {
  // Quagga のコールバックはマウント時に一度だけ登録するので、最新の props は ref 経由で参照する
  const callbacksRef = useRef({ receiveIsbn, receiveError })
  useEffect(() => {
    callbacksRef.current = { receiveIsbn, receiveError }
  })

  useEffect(() => {
    if (!navigator.mediaDevices) {
      callbacksRef.current.receiveError('Camera is not available on this browser. (HTTPS is required.)')
      return
    }

    let isUnmounted = false
    let isStarted = false
    let isDetected = false
    let scannerAttempts = 0

    const onDetected = (result: QuaggaJSResultObject): void => {
      if (isDetected) return
      const isbnCode = result.codeResult.code
      if (isbnCode !== null && isValidIsbn13(isbnCode)) {
        isDetected = true
        callbacksRef.current.receiveIsbn(isbnCode)
        return
      }
      scannerAttempts++
      if (scannerAttempts >= SCANNER_RETRY_COUNT_MAX) {
        callbacksRef.current.receiveError('ISBN\'s barcode start with 978. If this message appears repeatedly, you should cover other unrelated barcode up.')
      }
    }

    Quagga.init(
      {
        inputStream: {
          type: 'LiveStream',
          target: '#video',
          constraints: {
            facingMode: 'environment',
          },
        },
        numOfWorkers: 1,
        locate: true,
        decoder: {
          readers: ['ean_reader'],
        },
      },
      (err: any) => {
        if (isUnmounted) {
          // 初期化完了前に閉じられた場合はカメラを解放する
          void Quagga.stop()
          return
        }
        if (err) {
          console.error(err)
          callbacksRef.current.receiveError('Failed to start the camera. Please check camera permission.')
          return
        }
        Quagga.start()
        isStarted = true
        Quagga.onDetected(onDetected)
      },
    )

    return () => {
      isUnmounted = true
      if (isStarted) {
        Quagga.offDetected(onDetected)
        void Quagga.stop()
      }
    }
  }, [])

  return (
    <>
      <Video id="video" />
      <Container>
        <ScanMarker>
          <Marker />
          <Marker />
        </ScanMarker>
        <Info>Point to the book barcode</Info>
        <Tooltip title={'Close Camera'}>
          <IconButton aria-label="close" onClick={onCanceled}>
            <Close />
          </IconButton>
        </Tooltip>
      </Container>
    </>
  )
}

export default Scanner
