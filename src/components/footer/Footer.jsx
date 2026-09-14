import React from 'react'
import { ArrowUpRight, Camera, Mail, MapPin, ShieldCheck, Truck } from 'lucide-react'

const Footer = () => {
  const footerLinks = {
    Shop: ['New Arrivals', 'Best Sellers', 'Accessories', 'Gift Cards'],
    Support: ['Shipping Policy', 'Easy Returns', 'Size Guide', 'Help Center'],
    Company: ['About Us', 'Brand Story', 'Sustainability', 'Privacy Policy'],
  }

  return (
    <footer className='mt-20 border-t border-slate-200 bg-[var(--navy)] text-slate-300'>
      <div className='mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8'>
        <div className='grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]'>
          <div>
            <div className='flex items-center gap-3'>
              <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 font-extrabold text-white text-xl shadow-md'>
                P
              </div>
              <div>
                <p className='text-xl font-extrabold tracking-tight text-white'>PriceCraft</p>
                <p className='text-[10px] uppercase tracking-widest text-amber-400 font-semibold'>Curated Essentials</p>
              </div>
            </div>

            <p className='mt-4 max-w-sm text-xs leading-relaxed text-slate-400 font-normal'>
              Premium footwear, fashion, and lifestyle items designed for quality, comfort, and effortless elegance.
            </p>

            <div className='mt-6 flex flex-wrap gap-2 text-xs'>
              <div className='inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/60 px-3 py-1.5 font-medium text-slate-300'>
                <Truck className='h-3.5 w-3.5 text-amber-400' />
                Express Dispatch
              </div>
              <div className='inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/60 px-3 py-1.5 font-medium text-slate-300'>
                <ShieldCheck className='h-3.5 w-3.5 text-emerald-400' />
                Verified Secure
              </div>
            </div>
          </div>

          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <p className='text-xs font-bold uppercase tracking-widest text-amber-400'>{section}</p>
              <ul className='mt-4 space-y-2.5 text-xs text-slate-400 font-medium'>
                {links.map((link) => (
                  <li key={link}>
                    <a href='#' className='transition hover:text-white'> {link} </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className='text-xs font-bold uppercase tracking-widest text-amber-400'>Contact Us</p>
            <ul className='mt-4 space-y-3 text-xs text-slate-400 font-medium'>
              <li className='flex items-center gap-2.5'>
                <Mail className='h-4 w-4 text-amber-400 shrink-0' />
                support@pricecraft.in
              </li>
              <li className='flex items-center gap-2.5'>
                <MapPin className='h-4 w-4 text-amber-400 shrink-0' />
                Mumbai, Maharashtra, India
              </li>
              <li className='flex items-center gap-2.5'>
                <Camera className='h-4 w-4 text-amber-400 shrink-0' />
                @pricecraft.official
              </li>
            </ul>
          </div>
        </div>

        <div className='mt-12 flex flex-col gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between'>
          <p>© 2026 PriceCraft. All rights reserved.</p>
          <div className='flex items-center gap-2 font-medium text-slate-400'>
            <span>Designed with precision</span>
            <ArrowUpRight className='h-3.5 w-3.5 text-amber-400' />
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
