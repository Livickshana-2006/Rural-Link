export function notFound(req,res) { res.status(404).json({message:`Route not found: ${req.method} ${req.originalUrl}`}); }
export function errorHandler(err,req,res,next) {
  console.error(err);
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({message:'That email or record already exists.'});
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({message:'A related record could not be found.'});
  res.status(err.status || 500).json({message:err.message || 'Unexpected server error.'});
}
