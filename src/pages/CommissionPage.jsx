import React, { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import commissions from '../data/commissions'
import CEAPApp from '../solutions/ceap/CEAPApp'
import OASISApp from '../solutions/oasis/OASISApp'
import ForoMayoresApp from '../solutions/foromayores/ForoMayoresApp'
import AG2App from '../solutions/ag2/AG2App'
import AG3App from '../solutions/ag3/AG3App'
import CSNUApp from '../solutions/csnu/CSNUApp'
import CARPApp from '../solutions/carp/CARPApp'
import CIJApp from '../solutions/cij/CIJApp'
import PSPLApp from '../solutions/pspl/PSPLApp'
import CSWApp from '../solutions/csw/CSWApp'
import PeacebuildingApp from '../solutions/peacebuilding/PeacebuildingApp'
import PolarisTOSApp from '../solutions/onuturismo/PolarisTOSApp'
import COIApp from '../solutions/coi/COIApp'

export default function CommissionPage(){
  const { id } = useParams()
  
  console.log('CommissionPage Rendered. ID:', id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const commission = commissions.find(c => c.id === id)

  if(!commission) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold">Comisión no encontrada</h2>
        <p className="mt-2 text-sm text-white/70">Verifica el identificador de la comisión.</p>
        <Link to="/" className="mt-4 inline-block px-4 py-2 bg-white/6 rounded">Volver</Link>
      </div>
    </div>
  )

  // --- APP ROUTING ---

  // 1. CEAP
  if (commission.id === 'ceap') return <CEAPApp commission={commission} />
  
  // 2. COI (Explicit Check)
  if (commission.id === 'coi' || id === 'coi') {
    console.log('Routing to COIApp');
    return <COIApp commission={commission} />
  }

  // 3. Other Commissions
  if (commission.id === 'oasis') return <OASISApp commission={commission} />
  if (commission.id === 'foromayores') return <ForoMayoresApp commission={commission} />
  if (commission.id === 'ag2') return <AG2App commission={commission} />
  if (commission.id === 'ag3') {
    return <AG3App commission={commission} />
  }
  if (commission.id === 'csnu-extremo') return <CSNUApp commission={commission} />
  if (commission.id === 'carp') return <CARPApp commission={commission} />
  if (commission.id === 'cij') return <CIJApp commission={commission} />
  if (commission.id === 'publiclab') return <PSPLApp commission={commission} />
  if (commission.id === 'csw') return <CSWApp commission={commission} />
  if (commission.id === 'peacebuilding') return <PeacebuildingApp commission={commission} />
  if (commission.id === 'onu_turismo') return <PolarisTOSApp commission={commission} />

  // Generic app using template for remaining commissions
  const CommissionAppTemplate = React.lazy(() => import('../solutions/template/CommissionAppTemplate'))
  return (
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Cargando aplicación... (ID: {commission.id})</div>}>
      <CommissionAppTemplate commission={commission} />
    </React.Suspense>
  )
}
