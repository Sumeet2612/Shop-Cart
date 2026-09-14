import React from 'react'
import '../Header.css'

const Subheader1 = () => {
  return (
    <div className='top-utility-bar'>
      <div className='announcement-badge'>
        <span className='promo-tag'>Offer</span>
        <span>Free express delivery on orders above ₹3,999 across India</span>
      </div>
      <div className='utility-nav-group'>
        <div className='utility-item'>Support</div>
        <div className='utility-item'>
          India
          <span className='utility-chevron'>▾</span>
        </div>
        <div className='utility-item'>
          Mumbai
          <span className='utility-chevron'>▾</span>
        </div>
      </div>
    </div>
  )
}

export default Subheader1
