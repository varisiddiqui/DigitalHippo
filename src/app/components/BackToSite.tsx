import React from 'react'

const BackToSite = () => {
    return (
        <a
            href={process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#a0aec0',
                padding: '10px 16px',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: '500',
                borderRadius: '6px',
                margin: '8px 12px',
                border: '1px solid #2d3748',
                transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
                (e.currentTarget as HTMLAnchorElement).style.color = '#ffffff'
                ;(e.currentTarget as HTMLAnchorElement).style.borderColor = '#4a5568'
                ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor = '#2d3748'
            }}
            onMouseLeave={e => {
                (e.currentTarget as HTMLAnchorElement).style.color = '#a0aec0'
                ;(e.currentTarget as HTMLAnchorElement).style.borderColor = '#2d3748'
                ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'transparent'
            }}
        >
            ← Back to Site
        </a>
    )
}

export default BackToSite